<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * El voto pasa a ser único por dispositivo (cookie geko_voter) y categoría, no por IP.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('votes', function (Blueprint $table) {
            $table->string('voter_id', 64)->nullable()->after('nominee_id');
        });

        // Los votos ya registrados conservan su "dueño" (la IP) para no perderse ni chocar.
        DB::table('votes')->whereNull('voter_id')->update([
            'voter_id' => DB::getDriverName() === 'sqlite'
                ? DB::raw("'ip:' || ip_address")
                : DB::raw("CONCAT('ip:', ip_address)"),
        ]);

        Schema::table('votes', function (Blueprint $table) {
            $table->string('voter_id', 64)->nullable(false)->change();
            // Primero el índice nuevo: la llave foránea de category_id necesita un índice que empiece por ella.
            $table->unique(['category_id', 'voter_id']);
            $table->dropUnique(['category_id', 'ip_address']);
            $table->index('ip_address');
        });
    }

    public function down(): void
    {
        Schema::table('votes', function (Blueprint $table) {
            $table->dropIndex(['ip_address']);
            $table->unique(['category_id', 'ip_address']);
            $table->dropUnique(['category_id', 'voter_id']);
            $table->dropColumn('voter_id');
        });
    }
};
