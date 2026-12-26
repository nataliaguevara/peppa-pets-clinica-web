<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pets', function (Blueprint $table) {
            $table->string('microchip_number', 40)->nullable()->unique();
            $table->boolean('is_neutered')->default(false);
            $table->decimal('weight_kg', 5, 2)->nullable();
            $table->text('allergies')->nullable();
            $table->text('chronic_conditions')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('pets', function (Blueprint $table) {
            $table->dropUnique(['microchip_number']);
            $table->dropColumn(['microchip_number', 'is_neutered', 'weight_kg', 'allergies', 'chronic_conditions']);
        });
    }
};
