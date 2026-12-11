<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Winner;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class WinnerController extends Controller
{
    /**
     * Ganadores ya revelados (público).
     */
    public function index(): JsonResponse
    {
        $winners = Winner::query()
            ->whereNotNull('revealed_at')
            ->with(['category', 'nominee'])
            ->get()
            ->sortBy(fn (Winner $w) => [$w->category->sort_order, $w->category_id])
            ->values();

        return response()->json([
            'data' => $winners->map(fn (Winner $w) => [
                'category' => ['id' => $w->category->id, 'name' => $w->category->name, 'slug' => $w->category->slug],
                'nominee' => ['id' => $w->nominee->id, 'name' => $w->nominee->name, 'photo_url' => $w->nominee->photo_url],
                'total_votes' => $w->total_votes,
                'revealed_at' => $w->revealed_at?->toIso8601String(),
            ]),
        ]);
    }

    /**
     * Conteo de votos por categoría y nominado (solo admin).
     */
    public function results(): JsonResponse
    {
        $categories = Category::query()
            ->with(['nominees' => fn ($q) => $q->withCount('votes'), 'winner'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $categories->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'total_votes' => $category->nominees->sum('votes_count'),
                'winner_nominee_id' => $category->winner?->revealed_at ? $category->winner->nominee_id : null,
                'nominees' => $category->nominees
                    ->sortByDesc('votes_count')
                    ->values()
                    ->map(fn ($n) => ['id' => $n->id, 'name' => $n->name, 'votes' => $n->votes_count]),
            ]),
        ]);
    }

    /**
     * Calcula y revela el ganador de una categoría (solo admin).
     * Gana el nominado con más votos; en empate, el que llegó primero a ese total
     * (el que tenga el último voto más antiguo).
     */
    public function reveal(Category $category): JsonResponse
    {
        $top = $category->nominees()
            ->getQuery()
            ->reorder()
            ->select('nominees.*')
            ->selectSub(fn ($q) => $q->from('votes')->selectRaw('count(*)')->whereColumn('votes.nominee_id', 'nominees.id'), 'votes_count')
            ->selectSub(fn ($q) => $q->from('votes')->selectRaw('max(created_at)')->whereColumn('votes.nominee_id', 'nominees.id'), 'last_vote_at')
            ->orderByDesc('votes_count')
            ->orderBy('last_vote_at')
            ->orderBy('nominees.id')
            ->first();

        if (! $top || (int) $top->votes_count === 0) {
            return response()->json(['message' => 'Esta categoría todavía no tiene votos.'], 422);
        }

        $winner = DB::transaction(fn () => Winner::updateOrCreate(
            ['category_id' => $category->id],
            [
                'nominee_id' => $top->id,
                'total_votes' => (int) $top->votes_count,
                'revealed_at' => now(),
            ],
        ));

        return response()->json([
            'message' => 'Ganador revelado.',
            'data' => [
                'category' => ['id' => $category->id, 'name' => $category->name, 'slug' => $category->slug],
                'nominee' => ['id' => $top->id, 'name' => $top->name, 'photo_url' => $top->photo_url],
                'total_votes' => $winner->total_votes,
                'revealed_at' => $winner->revealed_at->toIso8601String(),
            ],
        ]);
    }

    /**
     * Oculta de nuevo el ganador de una categoría (solo admin).
     */
    public function destroy(Category $category): JsonResponse
    {
        $category->winner()->delete();

        return response()->json(['message' => 'Ganador ocultado.']);
    }
}
