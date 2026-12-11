<?php

namespace Tests\Feature;

use App\Models\Category;
use Database\Seeders\CategorySeeder;
use Database\Seeders\NomineeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VotingApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([CategorySeeder::class, NomineeSeeder::class]);
        config(['awards.admin_key' => 'secret', 'awards.voting_open' => true]);
    }

    private function voteFrom(string $ip, Category $category, int $nomineeId)
    {
        return $this->withServerVariables(['REMOTE_ADDR' => $ip])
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

    public function test_an_ip_can_vote_only_once_per_category(): void
    {
        $category = Category::first();
        [$a, $b] = $category->nominees->pluck('id')->all();

        $this->voteFrom('10.0.0.1', $category, $a)->assertCreated();
        $this->voteFrom('10.0.0.1', $category, $b)->assertStatus(409);
        $this->voteFrom('10.0.0.2', $category, $b)->assertCreated();

        // La misma IP sí puede votar en otra categoría.
        $other = Category::where('id', '!=', $category->id)->first();
        $this->voteFrom('10.0.0.1', $other, $other->nominees->first()->id)->assertCreated();

        $this->assertDatabaseCount('votes', 3);

        $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.1'])
            ->getJson("/api/categories/{$category->slug}")
            ->assertJsonPath('data.has_voted', true)
            ->assertJsonPath('data.voted_nominee_id', $a);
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
}
