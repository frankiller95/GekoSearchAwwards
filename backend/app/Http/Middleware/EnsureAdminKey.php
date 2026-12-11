<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Protege las acciones de administración (revelar ganadores, ver resultados)
 * con una clave simple enviada en la cabecera X-Admin-Key.
 */
class EnsureAdminKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $expected = (string) config('awards.admin_key');
        $given = (string) $request->header('X-Admin-Key', '');

        if ($expected === '' || ! hash_equals($expected, $given)) {
            return response()->json(['message' => 'No autorizado.'], 401);
        }

        return $next($request);
    }
}
