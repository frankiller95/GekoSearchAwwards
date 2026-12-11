<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\HttpFoundation\Response;

/**
 * Identifica a cada votante por dispositivo con una cookie propia (UUID), en lugar de la IP:
 * en el evento todos comparten el mismo WiFi y por tanto la misma IP pública.
 * (La dirección MAC no viaja en las peticiones HTTP, así que no se puede usar.)
 *
 * El identificador queda en $request->attributes->get('voter_id').
 */
class EnsureVoterId
{
    public const COOKIE = 'geko_voter';

    public function handle(Request $request, Closure $next): Response
    {
        $voterId = (string) $request->cookie(self::COOKIE, '');
        $isNew = ! Str::isUuid($voterId);

        if ($isNew) {
            $voterId = (string) Str::uuid();
        }

        $request->attributes->set('voter_id', $voterId);

        $response = $next($request);

        if ($isNew) {
            $response->headers->setCookie(new Cookie(
                name: self::COOKIE,
                value: $voterId,
                expire: now()->addYears(2),
                path: '/',
                secure: $request->isSecure(),
                httpOnly: true,
                raw: false,
                sameSite: Cookie::SAMESITE_LAX,
            ));
        }

        return $response;
    }
}
