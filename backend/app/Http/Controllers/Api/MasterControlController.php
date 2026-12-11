<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Control maestro: habilita, cierra u oculta la votación de cada categoría (solo admin).
 */
class MasterControlController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->withCount(['nominees', 'votes'])
            ->with(['nominees' => fn ($q) => $q->withCount('votes')->withMax('votes', 'created_at')])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $categories->map(fn (Category $category) => $this->payload($category)),
        ]);
    }

    public function update(Request $request, Category $category): JsonResponse
    {
        $data = $request->validate([
            'voting_status' => ['required', Rule::in(Category::STATUSES)],
        ]);

        $category->update(['voting_status' => $data['voting_status']]);
        $category->loadCount(['nominees', 'votes']);
        $category->load(['nominees' => fn ($q) => $q->withCount('votes')->withMax('votes', 'created_at')]);

        return response()->json([
            'message' => match ($category->voting_status) {
                Category::STATUS_OPEN => "Votación abierta: {$category->name}.",
                Category::STATUS_CLOSED => "Votación cerrada: {$category->name}.",
                default => "Categoría oculta: {$category->name}.",
            },
            'data' => $this->payload($category),
        ]);
    }

    /**
     * Reinicia la votación de una categoría: borra todos sus votos (y el ganador, si ya se había calculado).
     * Los dispositivos que ya votaron pueden volver a votar.
     */
    public function resetVotes(Category $category): JsonResponse
    {
        $deleted = DB::transaction(function () use ($category) {
            $category->winner()->delete();

            return $category->votes()->delete();
        });

        $category->loadCount(['nominees', 'votes']);
        $category->load(['nominees' => fn ($q) => $q->withCount('votes')->withMax('votes', 'created_at')]);

        return response()->json([
            'message' => "Votación reiniciada: {$category->name} ({$deleted} ".($deleted === 1 ? 'voto borrado' : 'votos borrados').').',
            'data' => $this->payload($category),
        ]);
    }

    private function payload(Category $category): array
    {
        $total = (int) $category->votes_count;

        // Mismo criterio que al revelar el ganador: más votos; en empate, quien llegó
        // primero a ese total (su último voto es el más antiguo); luego el id.
        $ranking = $category->nominees
            ->sort(fn ($a, $b) => [$b->votes_count, $a->votes_max_created_at ?? '', $a->id]
                <=> [$a->votes_count, $b->votes_max_created_at ?? '', $b->id])
            ->values();

        $first = $ranking->get(0);
        $second = $ranking->get(1);

        return [
            'id' => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
            'voting_status' => $category->voting_status,
            'nominees_count' => $category->nominees_count,
            'votes_count' => $total,
            // El primer lugar se definió por desempate (mismo número de votos que el segundo).
            'tie_break' => $first && $second && $first->votes_count > 0 && $first->votes_count === $second->votes_count,
            'nominees' => $ranking->map(fn ($n, $i) => [
                'id' => $n->id,
                'name' => $n->name,
                'photo_url' => $n->photo_url,
                'position' => $i + 1,
                'votes' => (int) $n->votes_count,
                'percent' => $total ? round($n->votes_count * 100 / $total, 1) : 0,
            ]),
        ];
    }
}
