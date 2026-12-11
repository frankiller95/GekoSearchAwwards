<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\MasterControlController;
use App\Http\Controllers\Api\VoteController;
use App\Http\Controllers\Api\WinnerController;
use App\Http\Middleware\EnsureAdminKey;
use App\Http\Middleware\EnsureVoterId;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Votante identificado por dispositivo (cookie), no por IP: en el evento todos comparten el WiFi.
Route::middleware(EnsureVoterId::class)->group(function () {
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{category}', [CategoryController::class, 'show']);
    Route::post('/categories/{category}/vote', [VoteController::class, 'store'])
        ->middleware('throttle:votes');
});

Route::get('/winners', [WinnerController::class, 'index']);

Route::prefix('admin')->middleware(EnsureAdminKey::class)->group(function () {
    Route::get('/results', [WinnerController::class, 'results']);

    // Control maestro: estado de la votación por categoría (hidden | open | closed).
    Route::get('/master-control', [MasterControlController::class, 'index']);
    Route::patch('/categories/{category}/status', [MasterControlController::class, 'update']);
    Route::delete('/categories/{category}/votes', [MasterControlController::class, 'resetVotes']);

    Route::post('/categories/{category}/reveal-winner', [WinnerController::class, 'reveal']);
    Route::delete('/categories/{category}/winner', [WinnerController::class, 'destroy']);

    // Diagnóstico: comprueba qué IP detecta Laravel (útil para configurar TRUSTED_PROXIES en el hosting).
    Route::get('/ip', fn (Request $request) => [
        'ip' => $request->ip(),
        'remote_addr' => $request->server('REMOTE_ADDR'),
        'x_forwarded_for' => $request->header('X-Forwarded-For'),
        'x_real_ip' => $request->header('X-Real-IP'),
        'cf_connecting_ip' => $request->header('CF-Connecting-IP'),
    ]);
});
