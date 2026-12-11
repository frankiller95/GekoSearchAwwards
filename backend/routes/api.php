<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\VoteController;
use App\Http\Controllers\Api\WinnerController;
use App\Http\Middleware\EnsureAdminKey;
use Illuminate\Support\Facades\Route;

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category}', [CategoryController::class, 'show']);
Route::post('/categories/{category}/vote', [VoteController::class, 'store'])
    ->middleware('throttle:30,1');

Route::get('/winners', [WinnerController::class, 'index']);

Route::prefix('admin')->middleware(EnsureAdminKey::class)->group(function () {
    Route::get('/results', [WinnerController::class, 'results']);
    Route::post('/categories/{category}/reveal-winner', [WinnerController::class, 'reveal']);
    Route::delete('/categories/{category}/winner', [WinnerController::class, 'destroy']);
});
