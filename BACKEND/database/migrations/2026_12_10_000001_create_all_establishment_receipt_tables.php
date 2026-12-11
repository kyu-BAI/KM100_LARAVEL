<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    protected array $tables = [
        'petc_consumables_receipts',
        'petc_voucher_receipts',
        'knoah_mari_sales_receipts',
        'knoah_mari_consumables_receipts',
        'knoah_mari_voucher_receipts',
        'knoah_mari_insurance_receipts',
        'red_goose_sales_receipts',
        'red_goose_consumables_receipts',
        'red_goose_voucher_receipts',
        'red_goose_insurance_receipts',
        'stc_sales_receipts',
        'stc_income_receipts',
        'stc_expense_receipts',
        'stc_consumables_receipts',
        'stc_voucher_receipts',
        'stc_insurance_receipts',
    ];

    public function up(): void
    {
        foreach ($this->tables as $tableName) {
            if (!Schema::hasTable($tableName)) {
                Schema::create($tableName, function (Blueprint $table) use ($tableName) {
                    $table->uuid('id')->primary();
                    $table->uuid('user_id')->nullable()->index();
                    $table->string('file_name', 255);
                    $table->string('title', 255)->nullable();
                    $table->string('establishment', 255)->nullable();
                    $table->string('receipt_date', 50)->nullable();
                    $table->text('description')->nullable();
                    $table->string('category', 100)->nullable();
                    $table->string('category_id', 100)->nullable();
                    $table->string('sub_category', 100)->nullable();
                    $table->string('sub_category_id', 100)->nullable();
                    $table->string('entity', 100)->nullable();
                    $table->string('year', 10)->nullable();
                    $table->string('month', 20)->nullable();
                    $table->decimal('amount', 12, 2)->default(0.00);
                    $table->string('currency', 10)->default('PHP');
                    $table->decimal('quantity', 10, 2)->default(1.00);
                    $table->string('unit', 50)->default('day');
                    $table->string('status', 50)->default('Active');
                    $table->string('file_format', 20)->default('DAILY');
                    $table->string('file_size', 50)->default('0 KB');
                    $table->longText('file_path')->nullable();
                    $table->text('notes')->nullable();
                    $table->json('tags')->nullable();
                    $table->json('preview_data')->nullable();
                    $table->timestamp('scanned_at')->nullable();
                    $table->timestamps();

                    $table->index(['entity', 'year'], "idx_{$tableName}_ent_yr");
                    $table->index('receipt_date', "idx_{$tableName}_rec_dt");
                    $table->index('category_id', "idx_{$tableName}_cat_id");
                    $table->index('status', "idx_{$tableName}_status");
                    $table->index('created_at', "idx_{$tableName}_created");

                    $table->foreign('user_id')
                        ->references('id')
                        ->on('users')
                        ->onDelete('set null');
                });
            }
        }

        $this->backfillExistingRecords();
    }

    protected function backfillExistingRecords(): void
    {
        if (Schema::hasTable('consumables_receipts')) {
            $rows = DB::table('consumables_receipts')->get();
            foreach ($rows as $row) {
                $target = $this->resolveConsumablesTable($row->entity ?? '', $row->sub_category ?? '');
                if ($target && Schema::hasTable($target)) {
                    DB::table($target)->insertOrIgnore((array) $row);
                }
            }
        }

        if (Schema::hasTable('voucher_receipts')) {
            $rows = DB::table('voucher_receipts')->get();
            foreach ($rows as $row) {
                $target = $this->resolveVoucherTable($row->entity ?? '', $row->sub_category ?? '');
                if ($target && Schema::hasTable($target)) {
                    DB::table($target)->insertOrIgnore((array) $row);
                }
            }
        }

        if (Schema::hasTable('inventory_items')) {
            $rows = DB::table('inventory_items')->get();
            foreach ($rows as $row) {
                $cat = strtolower((string) ($row->category_id ?: $row->category ?: ''));
                $branch = $this->normalizeBranch($row->entity ?? '', $row->sub_category ?? '');
                if (!$branch) {
                    continue;
                }

                $target = null;
                if (str_contains($cat, 'sale')) {
                    $target = match ($branch) {
                        'knoah_mari' => 'knoah_mari_sales_receipts',
                        'red_goose' => 'red_goose_sales_receipts',
                        'stc' => 'stc_sales_receipts',
                        default => null,
                    };
                } elseif (str_contains($cat, 'income')) {
                    $target = $branch === 'stc' ? 'stc_income_receipts' : null;
                }

                if ($target && Schema::hasTable($target)) {
                    DB::table($target)->insertOrIgnore((array) $row);
                }
            }
        }
    }

    protected function normalizeBranch(?string $entity, ?string $subCategory): ?string
    {
        $haystack = strtolower(trim(($entity ?? '') . ' ' . ($subCategory ?? '')));
        if (str_contains($haystack, 'knoah')) {
            return 'knoah_mari';
        }
        if (str_contains($haystack, 'red')) {
            return 'red_goose';
        }
        if (str_contains($haystack, 'stc')) {
            return 'stc';
        }
        if (str_contains($haystack, 'petc') || str_contains($haystack, 'office')) {
            return 'petc';
        }
        return null;
    }

    protected function resolveConsumablesTable(?string $entity, ?string $subCategory): ?string
    {
        return match ($this->normalizeBranch($entity, $subCategory)) {
            'knoah_mari' => 'knoah_mari_consumables_receipts',
            'red_goose' => 'red_goose_consumables_receipts',
            'stc' => 'stc_consumables_receipts',
            'petc' => 'petc_consumables_receipts',
            default => 'petc_consumables_receipts',
        };
    }

    protected function resolveVoucherTable(?string $entity, ?string $subCategory): ?string
    {
        return match ($this->normalizeBranch($entity, $subCategory)) {
            'knoah_mari' => 'knoah_mari_voucher_receipts',
            'red_goose' => 'red_goose_voucher_receipts',
            'stc' => 'stc_voucher_receipts',
            'petc' => 'petc_voucher_receipts',
            default => 'petc_voucher_receipts',
        };
    }

    public function down(): void
    {
        foreach ($this->tables as $tableName) {
            Schema::dropIfExists($tableName);
        }
    }
};
