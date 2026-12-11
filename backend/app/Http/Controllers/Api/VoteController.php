<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Vote;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class VoteController extends Controller
{
    /**
     * Registra un voto. Cada dispositivo (cookie geko_voter) solo puede votar una vez por categoría.
     */
    public function store(Request $request, Category $category): JsonResponse
    {
        abort_unless($category->isPublic(), 404);

        if (! config('awards.voting_open') || ! $category->isVotingOpen()) {
            return response()->json(['message' => 'La votación de esta categoría está cerrada.'], 403);
        }

        if ($category->winner()->whereNotNull('revealed_at')->exists()) {
            return response()->json(['message' => 'El ganador de esta categoría ya fue revelado.'], 403);
        }

        $data = $request->validate([
            'nominee_id' => ['required', 'integer'],
        ]);

        $nominee = $category->nominees()->whereKey($data['nominee_id'])->first();

        if (! $nominee) {
            return response()->json(['message' => 'El nominado no pertenece a esta categoría.'], 422);
        }

        // Identificador del dispositivo (cookie), ver EnsureVoterId. La IP se guarda solo como referencia.
        $voterId = (string) $request->attributes->get('voter_id');

        if (Vote::where('category_id', $category->id)->where('voter_id', $voterId)->exists()) {
            return response()->json(['message' => 'Ya registraste tu voto en esta categoría.'], 409);
        }

        try {
            Vote::create([
                'category_id' => $category->id,
                'nominee_id' => $nominee->id,
                'voter_id' => $voterId,
                'ip_address' => (string) $request->ip(),
                'user_agent' => Str::limit((string) $request->userAgent(), 250, ''),
            ]);
        } catch (UniqueConstraintViolationException) {
            // Dos peticiones simultáneas desde el mismo dispositivo.
            return response()->json(['message' => 'Ya registraste tu voto en esta categoría.'], 409);
        }

        return response()->json([
            'message' => '¡Gracias! Tu voto fue registrado.',
            'data' => [
                'category_id' => $category->id,
                'nominee_id' => $nominee->id,
            ],
        ], 201);
    }
}
