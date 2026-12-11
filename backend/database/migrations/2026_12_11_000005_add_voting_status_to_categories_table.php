<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Estado de la votación por categoría, controlado desde /control-maestro:
     *  - hidden: la categoría no se muestra (estado inicial).
     *  - open:   visible y aceptando votos.
     *  - closed: visible, pero ya no acepta votos.
     */
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->string('voting_status', 10)->default('hidden')->after('is_active');
        });
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn('voting_status');
        });
    }
};
