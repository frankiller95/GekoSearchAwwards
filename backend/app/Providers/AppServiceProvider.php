<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Límite de votos: por dispositivo (cookie) y, más holgado, por IP,
        // porque todos los invitados en el WiFi del evento salen con la misma IP.
        RateLimiter::for('votes', fn (Request $request) => [
            Limit::perMinute(30)->by('voter:'.$request->attributes->get('voter_id')),
            Limit::perMinute(1000)->by('ip:'.$request->ip()),
        ]);
    }
}
