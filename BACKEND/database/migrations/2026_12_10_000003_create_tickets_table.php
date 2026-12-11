<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('tickets')) {
            Schema::create('tickets', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->string('ticket_number', 40)->unique();
                $table->uuid('created_by')->index();
                $table->uuid('reviewed_by')->nullable()->index();
                $table->string('branch', 100)->index();
                $table->string('ticket_type', 30)->index(); // sales | income | expenses
                $table->string('target_table', 100);
                $table->string('status', 30)->default('pending')->index(); // pending | approved | rejected | closed
                $table->string('title', 255);
                $table->json('payload');
                $table->text('manager_notes')->nullable();
                $table->text('admin_notes')->nullable();
                $table->uuid('stored_receipt_id')->nullable();
                $table->text('confirmation_message')->nullable();
                $table->timestamp('confirmation_read_at')->nullable();
                $table->timestamp('verified_at')->nullable();
                $table->timestamp('closed_at')->nullable();
                $table->timestamps();

                $table->index(['branch', 'status'], 'idx_tickets_branch_status');
                $table->index(['created_by', 'status'], 'idx_tickets_creator_status');

                $table->foreign('created_by')
                    ->references('id')
                    ->on('users')
                    ->onDelete('cascade');

                $table->foreign('reviewed_by')
                    ->references('id')
                    ->on('users')
                    ->onDelete('set null');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
