<?php

use Illuminate\Support\Facades\Route;

/*
 * En producción Apache sirve directamente el frontend estático (public/index.html, etc.).
 * Estas rutas cubren el servidor de desarrollo (php artisan serve) y las URLs que no existen.
 */
Route::get('/', function () {
    $index = public_path('index.html');

    return file_exists($index) ? response()->file($index) : view('welcome');
});

Route::fallback(function () {
    $notFound = public_path('404.html');

    return file_exists($notFound)
        ? response(file_get_contents($notFound), 404)->header('Content-Type', 'text/html; charset=UTF-8')
        : abort(404);
});
