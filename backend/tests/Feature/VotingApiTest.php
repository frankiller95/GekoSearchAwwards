<?php

namespace Tests\Feature;

use App\Models\Category;
use Database\Seeders\CategorySeeder;
use Database\Seeders\NomineeSeeder;
use App\Http\Middleware\EnsureVoterId;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class VotingApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([CategorySeeder::class, NomineeSeeder::class]);
        config(['awards.admin_key' => 'secret', 'awards.voting_open' => true]);
        Category::query()->update(['voting_status' => Category::STATUS_OPEN]);
    }

    /** UUID estable para un "dispositivo" de prueba. */
    private function voterId(string $device): string
    {
        return preg_replace('/^(.{8})(.{4})(.{4})(.{4})(.{12})$/', '$1-$2-$3-$4-$5', md5($device));
    }

    /** Simula un dispositivo (cookie geko_voter). Todos salen por la misma IP, como en el WiFi del evento. */
    private function asVoter(string $device): static
    {
        return $this->withCredentials()
            ->withUnencryptedCookie(EnsureVoterId::COOKIE, $this->voterId($device))
            ->withServerVariables(['REMOTE_ADDR' => '192.168.1.1']);
    }

    private function voteFrom(string $device, Category $category, int $nomineeId)
    {
        return $this->asVoter($device)
            ->postJson("/api/categories/{$category->slug}/vote", ['nominee_id' => $nomineeId]);
    }

    public function test_lists_the_five_categories(): void
    {
        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.name', 'Risa del año')
            ->assertJsonPath('data.4.name', 'Espíritu protector')
            ->assertJsonPath('data.0.has_voted', false);
    }

    public function test_a_device_can_vote_only_once_per_category(): void
    {
        $category = Category::first();
        [$a, $b] = $category->nominees->pluck('id')->all();

        $this->voteFrom('10.0.0.1', $category, $a)->assertCreated();
        $this->voteFrom('10.0.0.1', $category, $b)->assertStatus(409);
        $this->voteFrom('10.0.0.2', $category, $b)->assertCreated();

        // El mismo dispositivo sí puede votar en otra categoría.
        $other = Category::where('id', '!=', $category->id)->first();
        $this->voteFrom('10.0.0.1', $other, $other->nominees->first()->id)->assertCreated();

        $this->assertDatabaseCount('votes', 3);

        $this->asVoter('10.0.0.1')
            ->getJson("/api/categories/{$category->slug}")
            ->assertJsonPath('data.has_voted', true)
            ->assertJsonPath('data.voted_nominee_id', $a);
    }

    public function test_devices_on_the_same_wifi_vote_independently(): void
    {
        $category = Category::first();
        $nominee = $category->nominees->first()->id;

        // Sin cookie: el servidor le asigna un identificador al dispositivo.
        $first = $this->withServerVariables(['REMOTE_ADDR' => '192.168.1.1'])->getJson('/api/categories');
        $first->assertOk()->assertCookie(EnsureVoterId::COOKIE, null, false);
        $cookie = collect($first->headers->getCookies())->firstWhere(fn ($c) => $c->getName() === EnsureVoterId::COOKIE);
        $this->assertTrue(Str::isUuid($cookie->getValue()));

        // Varios celulares con la misma IP votan cada uno una vez.
        foreach (['ana', 'beto', 'carla'] as $device) {
            $this->voteFrom($device, $category, $nominee)->assertCreated();
            $this->voteFrom($device, $category, $nominee)->assertStatus(409);
        }

        $this->assertDatabaseCount('votes', 3);
        $this->asVoter('dani')->getJson("/api/categories/{$category->slug}")->assertJsonPath('data.has_voted', false);
        $this->asVoter('ana')->getJson("/api/categories/{$category->slug}")->assertJsonPath('data.has_voted', true);
    }

    public function test_rejects_a_nominee_from_another_category(): void
    {
        [$first, $second] = Category::orderBy('id')->take(2)->get();

        $this->voteFrom('10.0.0.1', $first, $second->nominees->first()->id)->assertStatus(422);
        $this->assertDatabaseCount('votes', 0);
    }

    public function test_admin_endpoints_require_the_key(): void
    {
        $slug = Category::first()->slug;

        $this->getJson('/api/admin/results')->assertUnauthorized();
        $this->postJson("/api/admin/categories/{$slug}/reveal-winner", [], ['X-Admin-Key' => 'wrong'])->assertUnauthorized();
    }

    public function test_reveal_winner_picks_the_most_voted_nominee(): void
    {
        $category = Category::first();
        [$a, $b] = $category->nominees->pluck('id')->all();

        $this->voteFrom('10.0.0.1', $category, $a);
        $this->voteFrom('10.0.0.2', $category, $b);
        $this->voteFrom('10.0.0.3', $category, $b);

        $this->getJson('/api/winners')->assertJsonCount(0, 'data');

        $this->postJson("/api/admin/categories/{$category->slug}/reveal-winner", [], ['X-Admin-Key' => 'secret'])
            ->assertOk()
            ->assertJsonPath('data.nominee.id', $b)
            ->assertJsonPath('data.total_votes', 2);

        $this->assertDatabaseHas('winners', ['category_id' => $category->id, 'nominee_id' => $b, 'total_votes' => 2]);
        $this->getJson('/api/winners')->assertJsonCount(1, 'data');
        $this->getJson('/api/categories')->assertJsonPath('data.0.winner.nominee_id', $b);

        // Revelado el ganador, la categoría ya no acepta votos.
        $this->voteFrom('10.0.0.9', $category, $a)->assertForbidden();
    }

    public function test_cannot_reveal_a_category_without_votes(): void
    {
        $slug = Category::first()->slug;

        $this->postJson("/api/admin/categories/{$slug}/reveal-winner", [], ['X-Admin-Key' => 'secret'])
            ->assertStatus(422);
    }

    public function test_categories_start_hidden_and_the_master_control_opens_and_closes_them(): void
    {
        Category::query()->update(['voting_status' => Category::STATUS_HIDDEN]);
        $category = Category::first();
        $nominee = $category->nominees->first()->id;
        $admin = ['X-Admin-Key' => 'secret'];

        // Ocultas: no se listan, no se pueden ver ni votar.
        $this->getJson('/api/categories')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/categories/{$category->slug}")->assertNotFound();
        $this->voteFrom('10.0.0.1', $category, $nominee)->assertNotFound();

        // El control maestro requiere la clave.
        $this->getJson('/api/admin/master-control')->assertUnauthorized();
        $this->patchJson("/api/admin/categories/{$category->slug}/status", ['voting_status' => 'open'])->assertUnauthorized();
        $this->patchJson("/api/admin/categories/{$category->slug}/status", ['voting_status' => 'nope'], $admin)->assertUnprocessable();

        // Abrir: visible y acepta votos.
        $this->patchJson("/api/admin/categories/{$category->slug}/status", ['voting_status' => 'open'], $admin)
            ->assertOk()
            ->assertJsonPath('data.voting_status', 'open');
        $this->getJson('/api/categories')->assertJsonCount(1, 'data')->assertJsonPath('data.0.voting_status', 'open');
        $this->voteFrom('10.0.0.1', $category, $nominee)->assertCreated();

        // Cerrar: sigue visible pero ya no acepta votos.
        $this->patchJson("/api/admin/categories/{$category->slug}/status", ['voting_status' => 'closed'], $admin)->assertOk();
        $this->getJson("/api/categories/{$category->slug}")->assertOk()->assertJsonPath('data.voting_status', 'closed');
        $this->voteFrom('10.0.0.2', $category, $nominee)->assertForbidden();

        $this->getJson('/api/admin/master-control', $admin)
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.voting_status', 'closed')
            ->assertJsonPath('data.0.votes_count', 1)
            ->assertJsonPath('data.1.voting_status', 'hidden');
    }

    public function test_master_control_reports_votes_and_percentages_per_nominee(): void
    {
        $category = Category::first();
        [$a, $b, $c] = $category->nominees->pluck('id')->all();

        $this->voteFrom('10.0.0.1', $category, $b);
        $this->voteFrom('10.0.0.2', $category, $b);
        $this->voteFrom('10.0.0.3', $category, $b);
        $this->voteFrom('10.0.0.4', $category, $a);

        $this->getJson('/api/admin/master-control', ['X-Admin-Key' => 'secret'])
            ->assertOk()
            ->assertJsonPath('data.0.votes_count', 4)
            ->assertJsonPath('data.0.tie_break', false)
            ->assertJsonPath('data.0.nominees.0.id', $b)
            ->assertJsonPath('data.0.nominees.0.position', 1)
            ->assertJsonPath('data.0.nominees.0.votes', 3)
            ->assertJsonPath('data.0.nominees.0.percent', 75)
            ->assertJsonPath('data.0.nominees.1.id', $a)
            ->assertJsonPath('data.0.nominees.1.percent', 25)
            ->assertJsonPath('data.0.nominees.2.votes', 0);
    }

    public function test_master_control_resets_the_votes_of_one_category(): void
    {
        [$category, $other] = Category::orderBy('id')->take(2)->get();
        $nominee = $category->nominees->first()->id;

        $this->voteFrom('ana', $category, $nominee)->assertCreated();
        $this->voteFrom('beto', $category, $nominee)->assertCreated();
        $this->voteFrom('ana', $other, $other->nominees->first()->id)->assertCreated();

        $this->deleteJson("/api/admin/categories/{$category->slug}/votes")->assertUnauthorized();

        $this->deleteJson("/api/admin/categories/{$category->slug}/votes", [], ['X-Admin-Key' => 'secret'])
            ->assertOk()
            ->assertJsonPath('data.votes_count', 0)
            ->assertJsonPath('data.nominees.0.votes', 0);

        // Solo se borran los votos de esa categoría, y quien ya votó puede volver a votar.
        $this->assertDatabaseCount('votes', 1);
        $this->voteFrom('ana', $category, $nominee)->assertCreated();
    }
}
