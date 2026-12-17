<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('member_id')->nullable()->unique()->after('email');
            $table->unsignedTinyInteger('borrow_limit')->default(3)->after('member_id');
            $table->string('membership_status')->default('active')->after('borrow_limit');
            $table->timestamp('joined_at')->nullable()->after('membership_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['member_id', 'borrow_limit', 'membership_status', 'joined_at']);
        });
    }
};
