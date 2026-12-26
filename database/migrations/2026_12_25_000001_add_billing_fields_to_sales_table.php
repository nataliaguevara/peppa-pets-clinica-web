<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->string('document_type', 16)->default('boleta')->after('user_id');
            $table->string('document_number', 32)->nullable()->unique()->after('document_type');
            $table->string('customer_name', 160)->nullable()->after('document_number');
            $table->string('customer_document_type', 16)->nullable()->after('customer_name');
            $table->string('customer_document_number', 32)->nullable()->after('customer_document_type');
            $table->string('payment_method', 24)->nullable()->after('customer_document_number');
            $table->string('payment_status', 16)->default('paid')->after('payment_method');
            $table->dateTime('voided_at')->nullable()->after('payment_status');
            $table->string('void_reason', 500)->nullable()->after('voided_at');
            $table->index(['document_type', 'created_at']);
            $table->index(['payment_status', 'voided_at']);
        });
    }

    public function down(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->dropIndex(['document_type', 'created_at']);
            $table->dropIndex(['payment_status', 'voided_at']);
            $table->dropUnique(['document_number']);
            $table->dropColumn([
                'document_type', 'document_number', 'customer_name', 'customer_document_type',
                'customer_document_number', 'payment_method', 'payment_status', 'voided_at', 'void_reason',
            ]);
        });
    }
};
