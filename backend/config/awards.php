<?php

return [
    // Clave para las acciones de administración (revelar ganadores, ver resultados).
    'admin_key' => env('ADMIN_KEY', ''),

    // Si es false, la API rechaza nuevos votos.
    'voting_open' => env('VOTING_OPEN', true),
];
