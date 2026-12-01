<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            if (! Schema::hasColumn('sales', 'status')) {
                $table->string('status', 20)->default('paid')->after('payment_method');
            }
            if (! Schema::hasColumn('sales', 'qris_payload')) {
                $table->text('qris_payload')->nullable()->after('status');
            }
            if (! Schema::hasColumn('sales', 'qris_expires_at')) {
                $table->timestamp('qris_expires_at')->nullable()->after('qris_payload');
            }
        });
    }

    public function down(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->dropColumn(['status', 'qris_payload', 'qris_expires_at']);
        });
    }
};