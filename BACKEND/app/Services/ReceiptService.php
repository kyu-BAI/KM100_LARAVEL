<?php

namespace App\Services;

use App\Models\BaseReceipt;
use App\Models\ConsumablesReceipt;
use App\Models\IncomeReceipt;
use App\Models\InventoryItem;
use App\Models\KnoahMariConsumablesReceipt;
use App\Models\KnoahMariExpenseReceipt;
use App\Models\KnoahMariIncomeReceipt;
use App\Models\KnoahMariInsuranceReceipt;
use App\Models\KnoahMariSalesReceipt;
use App\Models\KnoahMariVoucherReceipt;
use App\Models\PetcConsumablesReceipt;
use App\Models\PetcExpenseReceipt;
use App\Models\PetcIncomeReceipt;
use App\Models\PetcInsuranceReceipt;
use App\Models\PetcSalesReceipt;
use App\Models\PetcVoucherReceipt;
use App\Models\RedGooseConsumablesReceipt;
use App\Models\RedGooseExpenseReceipt;
use App\Models\RedGooseIncomeReceipt;
use App\Models\RedGooseInsuranceReceipt;
use App\Models\RedGooseSalesReceipt;
use App\Models\RedGooseVoucherReceipt;
use App\Models\StcConsumablesReceipt;
use App\Models\StcExpenseReceipt;
use App\Models\StcIncomeReceipt;
use App\Models\StcInsuranceReceipt;
use App\Models\StcSalesReceipt;
use App\Models\StcVoucherReceipt;
use App\Models\User;
use App\Models\VoucherReceipt;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class ReceiptService
{
    /**
     * Lifetime of the cache version counters. They must never expire while
     * cached receipt rows exist, or the version falls back to 1 and stale
     * entries become visible again.
     */
    protected const CACHE_VERSION_TTL = 315360000;

    protected FileStorageService $fileStorageService;

    public function __construct(FileStorageService $fileStorageService)
    {
        $this->fileStorageService = $fileStorageService;
    }

    public const ALL_TABLES = [
        'petc_sales_receipts',
        'petc_income_receipts',
        'petc_expense_receipts',
        'petc_consumables_receipts',
        'petc_voucher_receipts',
        'petc_insurance_receipts',
        'knoah_mari_sales_receipts',
        'knoah_mari_income_receipts',
        'knoah_mari_expense_receipts',
        'knoah_mari_consumables_receipts',
        'knoah_mari_voucher_receipts',
        'knoah_mari_insurance_receipts',
        'red_goose_sales_receipts',
        'red_goose_income_receipts',
        'red_goose_expense_receipts',
        'red_goose_consumables_receipts',
        'red_goose_voucher_receipts',
        'red_goose_insurance_receipts',
        'stc_sales_receipts',
        'stc_income_receipts',
        'stc_expense_receipts',
        'stc_consumables_receipts',
        'stc_voucher_receipts',
        'stc_insurance_receipts',
        'income_receipts',
        'consumables_receipts',
        'voucher_receipts',
        'inventory_items',
    ];

    protected const DEDICATED_TABLES = [
        'petc_sales_receipts',
        'petc_income_receipts',
        'petc_expense_receipts',
        'petc_consumables_receipts',
        'petc_voucher_receipts',
        'petc_insurance_receipts',
        'knoah_mari_sales_receipts',
        'knoah_mari_income_receipts',
        'knoah_mari_expense_receipts',
        'knoah_mari_consumables_receipts',
        'knoah_mari_voucher_receipts',
        'knoah_mari_insurance_receipts',
        'red_goose_sales_receipts',
        'red_goose_income_receipts',
        'red_goose_expense_receipts',
        'red_goose_consumables_receipts',
        'red_goose_voucher_receipts',
        'red_goose_insurance_receipts',
        'stc_sales_receipts',
        'stc_income_receipts',
        'stc_expense_receipts',
        'stc_consumables_receipts',
        'stc_voucher_receipts',
        'stc_insurance_receipts',
        'income_receipts',
        'consumables_receipts',
        'voucher_receipts',
    ];

    public static function getAllModelClasses(): array
    {
        return [
            InventoryItem::class,
            PetcSalesReceipt::class,
            PetcIncomeReceipt::class,
            PetcExpenseReceipt::class,
            PetcConsumablesReceipt::class,
            PetcVoucherReceipt::class,
            PetcInsuranceReceipt::class,
            KnoahMariSalesReceipt::class,
            KnoahMariIncomeReceipt::class,
            KnoahMariExpenseReceipt::class,
            KnoahMariConsumablesReceipt::class,
            KnoahMariVoucherReceipt::class,
            KnoahMariInsuranceReceipt::class,
            RedGooseSalesReceipt::class,
            RedGooseIncomeReceipt::class,
            RedGooseExpenseReceipt::class,
            RedGooseConsumablesReceipt::class,
            RedGooseVoucherReceipt::class,
            RedGooseInsuranceReceipt::class,
            StcSalesReceipt::class,
            StcIncomeReceipt::class,
            StcExpenseReceipt::class,
            StcConsumablesReceipt::class,
            StcVoucherReceipt::class,
            StcInsuranceReceipt::class,
            IncomeReceipt::class,
            ConsumablesReceipt::class,
            VoucherReceipt::class,
        ];
    }

    /**
     * Map table name to Eloquent model class.
     */
    public function resolveModelClass(string $tableName): string
    {
        return match ($tableName) {
            'petc_sales_receipts' => PetcSalesReceipt::class,
            'petc_income_receipts' => PetcIncomeReceipt::class,
            'petc_expense_receipts' => PetcExpenseReceipt::class,
            'petc_consumables_receipts' => PetcConsumablesReceipt::class,
            'petc_voucher_receipts' => PetcVoucherReceipt::class,
            'petc_insurance_receipts' => PetcInsuranceReceipt::class,
            'knoah_mari_sales_receipts' => KnoahMariSalesReceipt::class,
            'knoah_mari_income_receipts' => KnoahMariIncomeReceipt::class,
            'knoah_mari_expense_receipts' => KnoahMariExpenseReceipt::class,
            'knoah_mari_consumables_receipts' => KnoahMariConsumablesReceipt::class,
            'knoah_mari_voucher_receipts' => KnoahMariVoucherReceipt::class,
            'knoah_mari_insurance_receipts' => KnoahMariInsuranceReceipt::class,
            'red_goose_sales_receipts' => RedGooseSalesReceipt::class,
            'red_goose_income_receipts' => RedGooseIncomeReceipt::class,
            'red_goose_expense_receipts' => RedGooseExpenseReceipt::class,
            'red_goose_consumables_receipts' => RedGooseConsumablesReceipt::class,
            'red_goose_voucher_receipts' => RedGooseVoucherReceipt::class,
            'red_goose_insurance_receipts' => RedGooseInsuranceReceipt::class,
            'stc_sales_receipts' => StcSalesReceipt::class,
            'stc_income_receipts' => StcIncomeReceipt::class,
            'stc_expense_receipts' => StcExpenseReceipt::class,
            'stc_consumables_receipts' => StcConsumablesReceipt::class,
            'stc_voucher_receipts' => StcVoucherReceipt::class,
            'stc_insurance_receipts' => StcInsuranceReceipt::class,
            'income_receipts' => IncomeReceipt::class,
            'consumables_receipts' => ConsumablesReceipt::class,
            'voucher_receipts' => VoucherReceipt::class,
            'inventory_items' => InventoryItem::class,
            default => throw new InvalidArgumentException("Unknown or unsupported table: [{$tableName}]."),
        };
    }

    /**
     * Instantiate model instance from table name.
     */
    public function resolveModel(string $tableName): BaseReceipt
    {
        $class = $this->resolveModelClass($tableName);
        return new $class();
    }

    /**
     * Fetch receipts with filtering, branch access restrictions, and fast versioned caching.
     */
    public function listReceipts(User $user, array $filters): Collection
    {
        $version = Cache::get('receipts:version', 1);
        $userScope = $user->isEmployee() ? "emp_{$user->branch}" : "admin_{$user->id}";
        $filterHash = md5(json_encode($filters));
        $cacheKey = "receipts:v{$version}:{$userScope}:{$filterHash}";

        return Cache::remember($cacheKey, 180, function () use ($user, $filters) {
            $tableName = $filters['table'] ?? 'inventory_items';
            $modelClass = $this->resolveModelClass($tableName);

            /** @var Builder $query */
            $query = $modelClass::query()->select([
                'id',
                'user_id',
                'file_name',
                'title',
                'establishment',
                'receipt_date',
                'description',
                'category',
                'category_id',
                'sub_category',
                'sub_category_id',
                'entity',
                'year',
                'month',
                'amount',
                'currency',
                'quantity',
                'unit',
                'status',
                'file_format',
                'file_size',
                'file_path',
                'notes',
                'tags',
                'preview_data',
                'scanned_at',
                'created_at',
                'updated_at',
            ]);

            // Enforce employee branch ownership (uses index on entity; utf8mb4_unicode_ci is case-insensitive)
            if ($user->isEmployee() && !empty($user->branch) && strtolower(trim($user->branch)) !== 'all') {
                $query->where('entity', trim($user->branch));
            } elseif (!empty($filters['entity'])) {
                $query->where('entity', trim((string) $filters['entity']));
            }

            if (!empty($filters['year'])) {
                $query->where('year', (string) $filters['year']);
            }

            if (!empty($filters['month'])) {
                $query->where('month', strtoupper((string) $filters['month']));
            }

            if (!empty($filters['date_from'])) {
                $query->where('receipt_date', '>=', (string) $filters['date_from']);
            }

            if (!empty($filters['date_to'])) {
                $query->where('receipt_date', '<=', (string) $filters['date_to']);
            }

            if (!empty($filters['category'])) {
                $query->where(function ($q) use ($filters) {
                    $q->where('category', $filters['category'])
                      ->orWhere('category_id', $filters['category']);
                });
            }

            if (!empty($filters['status'])) {
                $query->where('status', $filters['status']);
            }

            if (!empty($filters['search'])) {
                $search = '%' . trim($filters['search']) . '%';
                $query->where(function ($q) use ($search) {
                    $q->where('file_name', 'like', $search)
                      ->orWhere('title', 'like', $search)
                      ->orWhere('establishment', 'like', $search)
                      ->orWhere('description', 'like', $search)
                      ->orWhere('notes', 'like', $search);
                });
            }

            if (!empty($filters['per_page'])) {
                $perPage = max(1, min(200, (int) $filters['per_page']));
                $page = max(1, (int) ($filters['page'] ?? 1));
                return $query->orderBy('created_at', 'desc')
                    ->orderBy('id', 'asc')
                    ->skip(($page - 1) * $perPage)
                    ->take($perPage)
                    ->get();
            }

            $limit = isset($filters['limit']) ? max(1, min(1000, (int) $filters['limit'])) : 500;

            return $query->orderBy('created_at', 'desc')->orderBy('id', 'asc')->limit($limit)->get();
        });
    }

    /**
     * Atomically invalidate all receipt listing caches across all user scopes.
     */
    public function invalidateReceiptCache(): void
    {
        try {
            // The database cache store returns false (not an exception) when the
            // version key does not exist yet, so seed it before incrementing.
            // Without this, the cache key never changes and every list, stats
            // and analytics read serves data from before the write.
            if (! Cache::add('receipts:version', 2, self::CACHE_VERSION_TTL)) {
                Cache::increment('receipts:version');
            }
            if (Cache::get('receipts:version') === null) {
                Cache::forever('receipts:version', time());
            }
        } catch (\Throwable $e) {
            try {
                Cache::forever('receipts:version', time());
            } catch (\Throwable $ignored) {
                // Cache unavailable: nothing to invalidate.
            }
        }
    }

    /**
     * Store a new receipt record.
     */
    public function createReceipt(User $user, array $data): BaseReceipt
    {
        $tableName = $data['table'] ?? 'inventory_items';
        $modelClass = $this->resolveModelClass($tableName);

        // Enforce employee branch ownership
        if ($user->isEmployee() && !empty($user->branch) && $user->branch !== 'All') {
            if (isset($data['entity']) && strtolower(trim($data['entity'])) !== strtolower(trim($user->branch))) {
                throw new AccessDeniedHttpException("You are only authorized to add records for branch: [{$user->branch}].");
            }
            $data['entity'] = $user->branch;
        }

        // Process file path / image
        if (!empty($data['file_path'])) {
            $data['file_path'] = $this->fileStorageService->storeReceiptImage($data['file_path']);
        }

        $data['user_id'] = $user->id;

        // Wrap primary write + inventory_items mirror in a transaction to prevent dual-storage drift
        $receipt = DB::transaction(function () use ($modelClass, $tableName, $data) {
            if (!empty($data['id'])) {
                $existing = $modelClass::find($data['id']);
                if ($existing) {
                    $existing->update($data);
                    $saved = $existing;
                } else {
                    $saved = $modelClass::create($data);
                }
            } else {
                $saved = $modelClass::create($data);
            }

            if ($tableName !== 'inventory_items') {
                $mirrorData = $data;
                unset($mirrorData['table']);
                $mirrorData['id'] = $saved->id;
                $existingMirror = InventoryItem::find($saved->id);
                if ($existingMirror) {
                    $existingMirror->update($mirrorData);
                } else {
                    InventoryItem::create($mirrorData);
                }
            }

            return $saved;
        });

        $this->invalidateReceiptCache();

        return $receipt;
    }

    /**
     * Find a single receipt by ID and table.
     */
    public function findReceipt(User $user, string $tableName, string $id): BaseReceipt
    {
        $modelClass = $this->resolveModelClass($tableName);
        $record = $modelClass::find($id);

        if (!$record) {
            throw new NotFoundHttpException("Record with ID [{$id}] not found in table [{$tableName}].");
        }

        if ($user->isEmployee() && !empty($user->branch) && strtolower(trim($user->branch)) !== 'all') {
            if (strtolower(trim((string) $record->entity)) !== strtolower(trim($user->branch))) {
                throw new AccessDeniedHttpException("Access denied to records outside assigned branch.");
            }
        }

        return $record;
    }

    /**
     * Update an existing receipt.
     */
    public function updateReceipt(User $user, string $tableName, string $id, array $data): BaseReceipt
    {
        $record = $this->findReceipt($user, $tableName, $id);

        if ($user->isEmployee() && !empty($user->branch) && strtolower(trim($user->branch)) !== 'all') {
            if (isset($data['entity']) && strtolower(trim((string) $data['entity'])) !== strtolower(trim($user->branch))) {
                throw new AccessDeniedHttpException("Cannot change entity outside assigned branch.");
            }
        }

        if (!empty($data['file_path'])) {
            $data['file_path'] = $this->fileStorageService->storeReceiptImage($data['file_path']);
        }

        DB::transaction(function () use ($record, $tableName, $id, $data) {
            $record->update($data);

            // DUAL-STORAGE RULE: If updated in dedicated table, mirror to inventory_items
            if ($tableName !== 'inventory_items') {
                $existingMirror = InventoryItem::find($id);
                if ($existingMirror) {
                    $existingMirror->update($data);
                }
            }
        });

        $this->invalidateReceiptCache();

        return $record->fresh();
    }

    /**
     * Delete a single receipt record.
     */
    public function deleteReceipt(User $user, string $tableName, string $id): bool
    {
        if ($user->isEmployee()) {
            throw new AccessDeniedHttpException("Only administrators can delete receipt records.");
        }

        $record = $this->findReceipt($user, $tableName, $id);

        $deleted = (bool) $record->delete();

        // DUAL-STORAGE RULE: If deleted from dedicated table, remove from inventory_items
        if ($tableName !== 'inventory_items') {
            InventoryItem::where('id', $id)->delete();
        } else {
            // Also clean up across any dedicated table
            foreach (self::DEDICATED_TABLES as $tbl) {
                $this->resolveModelClass($tbl)::where('id', $id)->delete();
            }
        }

        $this->invalidateReceiptCache();

        return $deleted;
    }

    /**
     * Bulk delete records within a database transaction.
     */
    public function bulkDeleteReceipts(User $user, string $tableName, array $ids): int
    {
        if ($user->isEmployee()) {
            throw new AccessDeniedHttpException("Only administrators can perform bulk deletions.");
        }

        $modelClass = $this->resolveModelClass($tableName);

        $deletedCount = DB::transaction(function () use ($modelClass, $tableName, $ids) {
            $count = $modelClass::whereIn('id', $ids)->delete();
            if ($tableName !== 'inventory_items') {
                InventoryItem::whereIn('id', $ids)->delete();
            } else {
                foreach (self::DEDICATED_TABLES as $tbl) {
                    $this->resolveModelClass($tbl)::whereIn('id', $ids)->delete();
                }
            }
            return $count;
        });

        $this->invalidateReceiptCache();

        return $deletedCount;
    }

    /**
     * Calculate global system statistics from the mirrored master inventory table (cached & non-duplicated).
     */
    public function getSystemStats(User $user): array
    {
        $version = Cache::get('receipts:version', 1);
        $userScope = ($user->isEmployee() && !empty($user->branch) && strtolower(trim($user->branch)) !== 'all')
            ? 'emp_' . strtolower(trim($user->branch))
            : 'admin';

        return Cache::remember("stats:v{$version}:{$userScope}", 120, function () use ($user) {
            $query = InventoryItem::query();

            if ($user->isEmployee() && !empty($user->branch) && strtolower(trim($user->branch)) !== 'all') {
                $query->where('entity', trim($user->branch));
            }

            $rows = $query
                ->selectRaw('entity, COUNT(*) as aggregate_count, COALESCE(SUM(amount), 0) as aggregate_sum')
                ->groupBy('entity')
                ->get();

            $totalRecords = 0;
            $totalAmount = 0.0;
            $byEntity = [
                'PETC' => ['count' => 0, 'amount' => 0.0],
                'Red Goose' => ['count' => 0, 'amount' => 0.0],
                'Knoah Mari' => ['count' => 0, 'amount' => 0.0],
                'STC' => ['count' => 0, 'amount' => 0.0],
            ];

            foreach ($rows as $row) {
                $eCount = (int) $row->aggregate_count;
                $eSum = (float) $row->aggregate_sum;

                $totalRecords += $eCount;
                $totalAmount += $eSum;

                $ent = $row->entity;
                if (isset($byEntity[$ent])) {
                    $byEntity[$ent]['count'] += $eCount;
                    $byEntity[$ent]['amount'] += $eSum;
                }
            }

            return [
                'total_records' => $totalRecords,
                'total_amount' => round($totalAmount, 2),
                'by_entity' => $byEntity,
            ];
        });
    }

    /**
     * Batch import historical Sales or Expenses records for a branch (Admin only).
     */
    public function importReceipts(
        User $user,
        string $entity,
        string $entryType,
        array $rows,
        bool $skipDuplicates = true
    ): array {
        if (!$user->isAdmin()) {
            throw new AccessDeniedHttpException('Only administrators can bulk import records.');
        }

        $tableMap = [
            'PETC' => [
                'sales' => ['table' => 'petc_sales_receipts', 'category' => 'Sales', 'category_id' => 'sales', 'sub_category_id' => 'petc-sales'],
                'expenses' => ['table' => 'petc_expense_receipts', 'category' => 'Expenses', 'category_id' => 'expenses', 'sub_category_id' => 'expenses-petc'],
            ],
            'Knoah Mari' => [
                'sales' => ['table' => 'knoah_mari_sales_receipts', 'category' => 'Sales', 'category_id' => 'sales', 'sub_category_id' => 'knoah-mari-sales'],
                'expenses' => ['table' => 'knoah_mari_expense_receipts', 'category' => 'Expenses', 'category_id' => 'expenses', 'sub_category_id' => 'expenses-knoah-mari'],
            ],
            'Red Goose' => [
                'sales' => ['table' => 'red_goose_sales_receipts', 'category' => 'Sales', 'category_id' => 'sales', 'sub_category_id' => 'red-goose-sales'],
                'expenses' => ['table' => 'red_goose_expense_receipts', 'category' => 'Expenses', 'category_id' => 'expenses', 'sub_category_id' => 'expenses-red-goose'],
            ],
            'STC' => [
                'sales' => ['table' => 'stc_sales_receipts', 'category' => 'Sales', 'category_id' => 'sales', 'sub_category_id' => 'stc-sales'],
                'expenses' => ['table' => 'stc_expense_receipts', 'category' => 'Expenses', 'category_id' => 'expenses', 'sub_category_id' => 'expenses-stc'],
            ],
        ];

        $target = $tableMap[$entity][$entryType] ?? null;
        if (!$target) {
            throw new InvalidArgumentException("Unsupported branch or entry type: {$entity} / {$entryType}.");
        }

        $tableName = $target['table'];
        $modelClass = $this->resolveModelClass($tableName);
        $monthNames = [1 => 'JAN', 2 => 'FEB', 3 => 'MAR', 4 => 'APR', 5 => 'MAY', 6 => 'JUN', 7 => 'JUL', 8 => 'AUG', 9 => 'SEP', 10 => 'OCT', 11 => 'NOV', 12 => 'DEC'];

        // Preload existing date+amount signatures to avoid N+1 duplicate queries
        $existingSignatures = [];
        if ($skipDuplicates) {
            $dates = array_values(array_unique(array_column($rows, 'receipt_date')));
            $existingRows = $modelClass::query()
                ->where('entity', $entity)
                ->whereIn('receipt_date', $dates)
                ->get(['receipt_date', 'amount', 'establishment', 'description', 'preview_data']);

            foreach ($existingRows as $ex) {
                $amtKey = number_format((float) $ex->amount, 2, '.', '');
                $orVal = strtolower(trim((string) ($ex->preview_data['or_number'] ?? '')));
                $descKey = strtolower(trim((string) ($ex->description ?: $ex->establishment ?: '')));
                $sig = $orVal !== ''
                    ? "{$ex->receipt_date}|{$amtKey}|or:{$orVal}"
                    : "{$ex->receipt_date}|{$amtKey}|d:{$descKey}";
                $existingSignatures[$sig] = true;
            }
        }

        $created = [];
        $skippedCount = 0;
        $totalAmount = 0.0;
        $now = now();

        DB::transaction(function () use (
            $user,
            $entity,
            $entryType,
            $target,
            $tableName,
            $modelClass,
            $rows,
            $skipDuplicates,
            &$existingSignatures,
            &$created,
            &$skippedCount,
            &$totalAmount,
            $monthNames,
            $now
        ) {
            $labelType = $entryType === 'sales' ? 'Sales' : 'Expenses';

            foreach ($rows as $idx => $row) {
                $receiptDate = trim((string) $row['receipt_date']);
                $amount = round((float) $row['amount'], 2);
                $amtKey = number_format($amount, 2, '.', '');
                $description = trim((string) ($row['description'] ?? ''));
                $establishment = trim((string) ($row['establishment'] ?? '')) ?: $entity;
                $orNumber = trim((string) ($row['or_number'] ?? ''));

                if ($skipDuplicates) {
                    $descKey = strtolower($description ?: $establishment);
                    $sig = $orNumber !== ''
                        ? "{$receiptDate}|{$amtKey}|or:" . strtolower($orNumber)
                        : "{$receiptDate}|{$amtKey}|d:{$descKey}";

                    if (isset($existingSignatures[$sig])) {
                        $skippedCount++;
                        continue;
                    }
                    $existingSignatures[$sig] = true;
                }

                $parts = explode('-', $receiptDate);
                $year = $parts[0] ?? date('Y');
                $monthNum = (int) ($parts[1] ?? date('n'));
                $monthShort = $monthNames[$monthNum] ?? strtoupper(date('M'));
                $subCategory = "{$entity} {$labelType} {$year}";
                $title = $description !== '' ? mb_substr($description, 0, 120) : "{$entity} {$labelType} ({$receiptDate})";
                $fileName = sprintf('Import_%s_%s_%s_%d.xlsx', strtoupper(str_replace(' ', '_', $entity)), strtoupper($entryType), $receiptDate, $idx + 1);

                $recordData = [
                    'user_id' => $user->id,
                    'file_name' => $fileName,
                    'title' => $title,
                    'establishment' => $establishment,
                    'receipt_date' => $receiptDate,
                    'description' => $description !== '' ? $description : "{$labelType} entry imported from spreadsheet",
                    'category' => $target['category'],
                    'category_id' => $target['category_id'],
                    'sub_category' => $subCategory,
                    'sub_category_id' => $target['sub_category_id'],
                    'entity' => $entity,
                    'year' => (string) $year,
                    'month' => $monthShort,
                    'amount' => $amount,
                    'currency' => 'PHP',
                    'quantity' => 1,
                    'unit' => 'entry',
                    'status' => 'Imported',
                    'file_format' => 'XLSX',
                    'file_size' => 'Imported',
                    'notes' => trim(implode(' | ', array_filter([
                        "Imported {$labelType}",
                        "Establishment: {$establishment}",
                        "Date: {$receiptDate}",
                        $orNumber !== '' ? "OR#: {$orNumber}" : null,
                        $description !== '' ? "Details: {$description}" : null,
                    ]))),
                    'tags' => ['imported', $entryType, strtolower(str_replace(' ', '-', $entity))],
                    'preview_data' => array_filter([
                        'import_source' => 'excel_import',
                        'or_number' => $orNumber !== '' ? $orNumber : null,
                        'establishment' => $establishment,
                        'receipt_date' => $receiptDate,
                    ], fn ($v) => $v !== null),
                    'scanned_at' => $now,
                ];

                $saved = $modelClass::create($recordData);

                $mirrorData = $recordData;
                $mirrorData['id'] = $saved->id;
                InventoryItem::create($mirrorData);

                $created[] = $saved;
                $totalAmount += $amount;
            }
        });

        if (count($created) > 0) {
            $this->invalidateReceiptCache();
        }

        return [
            'imported_count' => count($created),
            'skipped_count' => $skippedCount,
            'total_amount' => round($totalAmount, 2),
            'table' => $tableName,
            'receipts' => $created,
        ];
    }
}
