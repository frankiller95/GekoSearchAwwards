<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Vote;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    /**
     * Lista de categorías visibles (habilitadas desde el control maestro), con el ganador si ya fue revelado
     * y si este dispositivo ya votó en cada una.
     */
    public function index(Request $request): JsonResponse
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->where('voting_status', '!=', Category::STATUS_HIDDEN)
            ->withCount('nominees')
            ->with(['winner.nominee', 'nominees'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $votedCategoryIds = Vote::where('voter_id', $request->attributes->get('voter_id'))
            ->pluck('nominee_id', 'category_id');

        return response()->json([
            'voting_open' => (bool) config('awards.voting_open'),
            'data' => $categories->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'image_url' => $category->image_url,
                'voting_status' => $category->voting_status,
                'nominees_count' => $category->nominees_count,
                'has_voted' => $votedCategoryIds->has($category->id),
                'winner' => $this->winnerPayload($category),
                'nominees' => $category->nominees->map(fn ($n) => [
                    'id' => $n->id,
                    'name' => $n->name,
                    'photo_url' => $n->photo_url,
                ]),
            ]),
        ]);
    }

    /**
     * Detalle de una categoría con sus nominados.
     */
    public function show(Request $request, Category $category): JsonResponse
    {
        abort_unless($category->isPublic(), 404);

        $category->load(['nominees', 'winner.nominee']);

        $vote = Vote::where('category_id', $category->id)
            ->where('voter_id', $request->attributes->get('voter_id'))
            ->first();

        return response()->json([
            'voting_open' => (bool) config('awards.voting_open'),
            'data' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'image_url' => $category->image_url,
                'voting_status' => $category->voting_status,
                'has_voted' => (bool) $vote,
                'voted_nominee_id' => $vote?->nominee_id,
                'winner' => $this->winnerPayload($category),
                'nominees' => $category->nominees->map(fn ($nominee) => [
                    'id' => $nominee->id,
                    'name' => $nominee->name,
                    'description' => $nominee->description,
                    'photo_url' => $nominee->photo_url,
                ]),
            ],
        ]);
    }

    private function winnerPayload(Category $category): ?array
    {
        $winner = $category->winner;

        if (! $winner || ! $winner->revealed_at) {
            return null;
        }

        return [
            'nominee_id' => $winner->nominee_id,
            'name' => $winner->nominee?->name,
            'photo_url' => $winner->nominee?->photo_url,
            'total_votes' => $winner->total_votes,
            'revealed_at' => $winner->revealed_at?->toIso8601String(),
        ];
    }
}
