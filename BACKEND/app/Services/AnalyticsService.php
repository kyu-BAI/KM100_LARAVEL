<?php

namespace App\Services;

use App\Models\User;
use Carbon\Carbon;
use DateTimeZone;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    public const BUSINESS_TIMEZONE = 'Asia/Manila';

    protected const MONTHS_SHORT = [
        1 => 'Jan',
        2 => 'Feb',
        3 => 'Mar',
        4 => 'Apr',
        5 => 'May',
        6 => 'Jun',
        7 => 'Jul',
        8 => 'Aug',
        9 => 'Sep',
        10 => 'Oct',
        11 => 'Nov',
        12 => 'Dec',
    ];

    protected const KEEP_ACRONYMS = [
        'PETC', 'STC', 'KM100', 'VAT', 'BIR', 'OR', 'SI', 'SM', 'PH', 'POS',
        'GCASH', 'ATM', 'IT', 'ID', 'KM', 'RG', 'BDO', 'BPI', 'CTPL', 'LTO',
    ];

    protected ReceiptService $receiptService;

    public function __construct(ReceiptService $receiptService)
    {
        $this->receiptService = $receiptService;
    }

    /**
     * Build mathematically consistent dashboard analytics for a single (year, month, entity, category) slice.
     *
     * Mathematical invariant:
     *   sum(daily_trend.total)
     *   === sum(weekly_overview.total)
     *   === monthly_overview[month - 1].total
     *   === sum(sales_by_source.total)
     *   === sum(recorded_entries.amount)
     *   === totals.month_total
     */
    public function getDashboardAnalytics(User $user, array $params): array
    {
        $tz = $this->resolveBusinessTimezone();
        $now = Carbon::now($tz);

        $year = isset($params['year']) ? (int) $params['year'] : (int) $now->year;
        $month = isset($params['month']) ? (int) $params['month'] : (int) $now->month;
        $category = strtolower(trim((string) ($params['category'] ?? 'sales')));
        if ($category === '') {
            $category = 'sales';
        }

        // Enforce server-side branch scoping for employee accounts
        $entityFilter = null;
        if ($user->isEmployee() && ! empty($user->branch) && strtolower(trim((string) $user->branch)) !== 'all') {
            $entityFilter = $this->canonicalEntity(trim((string) $user->branch));
        } elseif (! empty($params['entity']) && strtolower(trim((string) $params['entity'])) !== 'all') {
            $entityFilter = $this->canonicalEntity(trim((string) $params['entity']));
        }

        $version = Cache::get('receipts:version', 1);
        $userScope = ($user->isEmployee() && $entityFilter)
            ? 'emp_'.strtolower($entityFilter)
            : 'admin';
        $cacheKey = sprintf(
            'dashboard_analytics:v%s:%s:%d:%02d:%s:%s:%s',
            $version,
            $userScope,
            $year,
            $month,
            strtolower($entityFilter ?? 'all'),
            $category,
            $now->format('Y-m-d')
        );

        return Cache::remember($cacheKey, 120, function () use ($year, $month, $entityFilter, $category, $tz, $now) {
            return $this->computeAnalytics($year, $month, $entityFilter, $category, $tz, $now);
        });
    }

    protected function computeAnalytics(
        int $year,
        int $month,
        ?string $entityFilter,
        string $category,
        DateTimeZone $tz,
        Carbon $now
    ): array {
        $todayKey = $now->format('Y-m-d');
        $daysInMonth = Carbon::create($year, $month, 1, 0, 0, 0, $tz)->daysInMonth;
        $monthKey = sprintf('%04d-%02d', $year, $month);
        $monthLabel = sprintf('%s %04d', self::MONTHS_SHORT[$month], $year);

        $rawRows = $this->loadMergedRecords($entityFilter);

        $undatedCount = 0;
        $yearRecords = [];
        $monthRecords = [];
        $todayCents = 0;

        foreach ($rawRows as $row) {
            // Confirm branch match after table/filename fallback normalization
            if ($entityFilter !== null && strcasecmp($row['entity'], $entityFilter) !== 0) {
                continue;
            }

            $bucketType = $this->classifyRecordForCategory($row, $category);
            if ($bucketType === null) {
                continue;
            }

            $signedCents = $this->toCents($row['amount']);
            if ($category === 'income' && $bucketType === 'expenses') {
                $signedCents = -$signedCents;
            }

            $parsedDate = $this->resolveLocalBusinessDate($row, $tz);
            if ($parsedDate === null) {
                $undatedCount++;

                continue;
            }

            $dateKey = $parsedDate['date'];
            if ($dateKey === $todayKey) {
                $todayCents += $signedCents;
            }

            if ($parsedDate['year'] !== $year) {
                continue;
            }

            $enriched = $row;
            $enriched['business_date'] = $dateKey;
            $enriched['business_year'] = $parsedDate['year'];
            $enriched['business_month'] = $parsedDate['month'];
            $enriched['business_day'] = $parsedDate['day'];
            $enriched['signed_cents'] = $signedCents;
            $enriched['bucket_type'] = $bucketType;

            $yearRecords[] = $enriched;
            if ($parsedDate['month'] === $month) {
                $monthRecords[] = $enriched;
            }
        }

        // 1. Monthly overview (Jan..Dec for $year)
        $monthlyCents = array_fill(1, 12, 0);
        $monthlyCounts = array_fill(1, 12, 0);
        $yearTotalCents = 0;
        foreach ($yearRecords as $rec) {
            $m = $rec['business_month'];
            $monthlyCents[$m] += $rec['signed_cents'];
            $monthlyCounts[$m]++;
            $yearTotalCents += $rec['signed_cents'];
        }

        $monthlyOverview = [];
        for ($m = 1; $m <= 12; $m++) {
            $short = self::MONTHS_SHORT[$m];
            $monthlyOverview[] = [
                'month' => $m,
                'key' => sprintf('%04d-%02d', $year, $m),
                'label' => $short,
                'long_label' => sprintf('%s %04d', $short, $year),
                'total' => $this->fromCents($monthlyCents[$m]),
                'count' => $monthlyCounts[$m],
            ];
        }

        // 2. Daily trend (Days 1..daysInMonth with 0 fill)
        $dailyCents = array_fill(1, $daysInMonth, 0);
        $dailyCounts = array_fill(1, $daysInMonth, 0);
        $monthTotalCents = 0;

        foreach ($monthRecords as $rec) {
            $d = $rec['business_day'];
            $dailyCents[$d] += $rec['signed_cents'];
            $dailyCounts[$d]++;
            $monthTotalCents += $rec['signed_cents'];
        }

        $dailyTrend = [];
        $activeDays = 0;
        $bestDay = null;
        $bestDayCents = null;

        for ($d = 1; $d <= $daysInMonth; $d++) {
            $dateStr = sprintf('%04d-%02d-%02d', $year, $month, $d);
            $labelStr = sprintf('%s %d', self::MONTHS_SHORT[$month], $d);
            $c = $dailyCounts[$d];
            $tCents = $dailyCents[$d];
            $tFloat = $this->fromCents($tCents);

            if ($c > 0) {
                $activeDays++;
                if ($bestDayCents === null || $tCents > $bestDayCents) {
                    $bestDayCents = $tCents;
                    $bestDay = [
                        'date' => $dateStr,
                        'day' => $d,
                        'label' => $labelStr,
                        'total' => $tFloat,
                        'count' => $c,
                    ];
                }
            }

            $dailyTrend[] = [
                'day' => $d,
                'date' => $dateStr,
                'label' => $labelStr,
                'total' => $tFloat,
                'count' => $c,
            ];
        }

        // 3. Weekly overview: strictly anchored to Days 1-7, 8-14, 15-21, 22-28, 29-end
        $weekRanges = [
            [1, min(7, $daysInMonth)],
            [8, min(14, $daysInMonth)],
            [15, min(21, $daysInMonth)],
            [22, min(28, $daysInMonth)],
        ];
        if ($daysInMonth >= 29) {
            $weekRanges[] = [29, $daysInMonth];
        }

        $weeklyOverview = [];
        foreach ($weekRanges as $idx => [$startDay, $endDay]) {
            if ($startDay > $daysInMonth) {
                continue;
            }
            $wCents = 0;
            $wCount = 0;
            for ($d = $startDay; $d <= $endDay; $d++) {
                $wCents += $dailyCents[$d];
                $wCount += $dailyCounts[$d];
            }
            $startDate = sprintf('%04d-%02d-%02d', $year, $month, $startDay);
            $endDate = sprintf('%04d-%02d-%02d', $year, $month, $endDay);
            $shortStart = sprintf('%s %d', self::MONTHS_SHORT[$month], $startDay);
            $shortEnd = sprintf('%s %d', self::MONTHS_SHORT[$month], $endDay);

            $weeklyOverview[] = [
                'week' => $idx + 1,
                'label' => "{$shortStart} – {$shortEnd}",
                'short_label' => $shortStart,
                'start_day' => $startDay,
                'end_day' => $endDay,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'total' => $this->fromCents($wCents),
                'count' => $wCount,
            ];
        }

        // 4. Recorded entries & Sales by Source from the exact same $monthRecords slice
        $sourceGroups = [];
        $recordedEntries = [];

        // Sort newest business_date first, then created_at desc, then id asc for deterministic order
        usort($monthRecords, function (array $a, array $b): int {
            if ($a['business_date'] !== $b['business_date']) {
                return $b['business_date'] <=> $a['business_date'];
            }
            if ($a['created_at_raw'] !== $b['created_at_raw']) {
                return $b['created_at_raw'] <=> $a['created_at_raw'];
            }

            return $a['id'] <=> $b['id'];
        });

        foreach ($monthRecords as $rec) {
            $sourceLabel = $this->resolveSourceLabel($rec, $category);
            $sourceNormKey = strtolower($sourceLabel);

            if (! isset($sourceGroups[$sourceNormKey])) {
                $sourceGroups[$sourceNormKey] = [
                    'source' => $sourceLabel,
                    'cents' => 0,
                    'count' => 0,
                ];
            }
            $sourceGroups[$sourceNormKey]['cents'] += $rec['signed_cents'];
            $sourceGroups[$sourceNormKey]['count']++;

            $normalizedEntry = $this->buildNormalizedEntry($rec, $sourceLabel);
            $recordedEntries[] = $normalizedEntry;
        }

        $sourceList = array_values($sourceGroups);
        usort($sourceList, function (array $a, array $b): int {
            if ($b['cents'] !== $a['cents']) {
                return $b['cents'] <=> $a['cents'];
            }

            return strcasecmp($a['source'], $b['source']);
        });

        $absDenominatorCents = 0;
        foreach ($sourceList as $grp) {
            $absDenominatorCents += abs($grp['cents']);
        }

        $salesBySource = [];
        foreach ($sourceList as $grp) {
            $share = $absDenominatorCents > 0
                ? round((abs($grp['cents']) / $absDenominatorCents) * 100, 2)
                : 0.0;
            $salesBySource[] = [
                'source' => $grp['source'],
                'total' => $this->fromCents($grp['cents']),
                'count' => $grp['count'],
                'share' => $share,
            ];
        }

        // 5. Top products aggregated from preview_data / line_items (with entry-level fallback when no line items exist)
        $topProducts = $this->buildTopProducts($monthRecords, $category);

        $entryCount = count($monthRecords);
        $monthTotal = $this->fromCents($monthTotalCents);
        $dailyAverage = $activeDays > 0 ? round($monthTotalCents / 100 / $activeDays, 2) : 0.0;

        return [
            'filters' => [
                'year' => $year,
                'month' => $month,
                'month_key' => $monthKey,
                'month_label' => $monthLabel,
                'days_in_month' => $daysInMonth,
                'entity' => $entityFilter ?? 'all',
                'category' => $category,
                'timezone' => $tz->getName(),
            ],
            'totals' => [
                'month_total' => $monthTotal,
                'year_total' => $this->fromCents($yearTotalCents),
                'today_total' => $this->fromCents($todayCents),
                'entry_count' => $entryCount,
                'year_entry_count' => count($yearRecords),
                'active_days' => $activeDays,
                'daily_average' => $dailyAverage,
                'best_day' => $bestDay,
                'undated_count' => $undatedCount,
            ],
            'daily_trend' => $dailyTrend,
            'weekly_overview' => $weeklyOverview,
            'monthly_overview' => $monthlyOverview,
            'sales_by_source' => $salesBySource,
            'top_products' => $topProducts,
            'recorded_entries' => $recordedEntries,
        ];
    }

    /**
     * Load all non-blob columns across master + dedicated tables, deduplicating by UUID
     * with dedicated-table rows overriding inventory_items mirrors (matching frontend fetchData(_, true)).
     *
     * Note: file_path LONGTEXT is intentionally NOT selected into memory; only a boolean `has_file` flag is selected.
     */
    protected function loadMergedRecords(?string $entityFilter): array
    {
        $selectColumns = [
            'id',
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
            'notes',
            'preview_data',
            'scanned_at',
            'created_at',
            DB::raw("CASE WHEN file_path IS NOT NULL AND file_path != '' THEN 1 ELSE 0 END AS has_file"),
        ];

        // Query inventory_items first, then dedicated tables so dedicated tables win on duplicate IDs
        $orderedTables = array_merge(
            ['inventory_items'],
            array_values(array_diff(ReceiptService::ALL_TABLES, ['inventory_items']))
        );

        $merged = [];

        foreach ($orderedTables as $tableName) {
            $query = DB::table($tableName)->select($selectColumns);

            // For inventory_items or tables with explicit entity matching, keep rows whose entity is empty so table-prefix fallback can classify them
            if ($entityFilter !== null) {
                $tableDefaultEntity = $this->inferEntityFromTable($tableName);
                if ($tableDefaultEntity !== null && strcasecmp($tableDefaultEntity, $entityFilter) !== 0) {
                    $query->where('entity', $entityFilter);
                } else {
                    $query->where(function ($q) use ($entityFilter) {
                        $q->where('entity', $entityFilter)
                            ->orWhereNull('entity')
                            ->orWhere('entity', '');
                    });
                }
            }

            foreach ($query->cursor() as $row) {
                $id = (string) $row->id;
                $preview = $this->decodeJsonArray($row->preview_data);
                $normalized = $this->normalizeDbRow($row, $tableName, $preview);
                $merged[$id] = $normalized;
            }
        }

        return array_values($merged);
    }

    /**
     * Normalize category, category_id, and entity using the same fallback rules as FRONTEND/src/services/dataMapper.js.
     */
    protected function normalizeDbRow(object $row, string $tableName, array $preview): array
    {
        $rawCat = trim((string) ($row->category ?? ''));
        $fileName = (string) ($row->file_name ?? '');
        $tbl = strtolower($tableName);

        $isSalesTbl = str_ends_with($tbl, '_sales_receipts');
        $isIncomeTbl = str_ends_with($tbl, '_income_receipts') || $tbl === 'income_receipts';
        $isInsuranceTbl = str_ends_with($tbl, '_insurance_receipts');
        $isConsumablesTbl = str_ends_with($tbl, '_consumables_receipts') || $tbl === 'consumables_receipts';
        $isVoucherTbl = str_ends_with($tbl, '_voucher_receipts') || $tbl === 'voucher_receipts';

        if (
            $rawCat === ''
            || ($rawCat === 'Expenses' && (
                $isSalesTbl || $isIncomeTbl || $isInsuranceTbl || $isConsumablesTbl || $isVoucherTbl
                || str_contains($fileName, 'SALES')
                || str_contains($fileName, 'INC')
                || str_contains($fileName, 'INS')
                || str_contains($fileName, 'CNS')
                || str_contains($fileName, 'VCH')
            ))
        ) {
            if ($isSalesTbl || str_contains($fileName, 'SALES')) {
                $rawCat = $tbl === 'petc_sales_receipts' ? 'PETC Sales' : 'Sales';
            } elseif ($isInsuranceTbl || str_contains($fileName, 'INS')) {
                $rawCat = $tbl === 'petc_insurance_receipts' ? 'PETC Insurance' : 'Insurance';
            } elseif ($isIncomeTbl || str_contains($fileName, 'INC')) {
                $rawCat = $tbl === 'petc_income_receipts' ? 'PETC Income' : 'Income';
            } elseif ($isConsumablesTbl || str_contains($fileName, 'CNS')) {
                $rawCat = 'Consumables';
            } elseif ($isVoucherTbl || str_contains($fileName, 'VCH')) {
                $rawCat = 'Vouchers';
            } elseif ($rawCat === '') {
                $rawCat = 'Expenses';
            }
        }

        $rawCatId = trim((string) ($row->category_id ?? ''));
        if ($rawCatId === '' || ($rawCatId === 'expenses' && $rawCat !== 'Expenses')) {
            $rawCatId = match ($rawCat) {
                'PETC Sales' => 'petc-sales',
                'Sales' => 'sales',
                'PETC Income' => 'petc-income',
                'Income' => 'income',
                'PETC Insurance' => 'petc-insurance',
                'Insurance' => 'insurance',
                'Consumables' => 'consumables',
                'Vouchers' => 'vouchers',
                default => strtolower((string) preg_replace('/\s+/', '-', $rawCat)),
            };
        }

        $rawEntity = trim((string) ($row->entity ?? ''));
        if ($rawEntity === '') {
            $rawEntity = $this->inferEntityFromTable($tbl)
                ?? (str_contains($fileName, '-KM') ? 'Knoah Mari'
                    : (str_contains($fileName, '-RG') ? 'Red Goose'
                        : (str_contains($fileName, '-STC') ? 'STC' : 'PETC')));
        } else {
            $rawEntity = $this->canonicalEntity($rawEntity);
        }

        $establishment = trim((string) ($row->establishment ?? ($preview['establishment'] ?? '')));
        $supplier = trim((string) ($preview['supplier'] ?? ''));
        if ($supplier === '' && $establishment !== '' && strcasecmp($establishment, $rawEntity) !== 0) {
            $supplier = $establishment;
        }

        return [
            'id' => (string) $row->id,
            'table' => $tableName,
            'file_name' => $fileName,
            'title' => trim((string) ($row->title ?? '')),
            'establishment' => $establishment,
            'supplier' => $supplier,
            'receipt_date_raw' => trim((string) ($row->receipt_date ?? ($preview['receipt_date'] ?? ($preview['date'] ?? '')))),
            'scanned_at_raw' => $row->scanned_at ? (string) $row->scanned_at : '',
            'created_at_raw' => $row->created_at ? (string) $row->created_at : '',
            'description' => trim((string) ($row->description ?? ($preview['description'] ?? ''))),
            'category' => $rawCat,
            'category_id' => $rawCatId,
            'sub_category' => trim((string) ($row->sub_category ?? '')),
            'sub_category_id' => trim((string) ($row->sub_category_id ?? '')),
            'entity' => $rawEntity,
            'amount' => (float) ($row->amount ?? 0),
            'currency' => trim((string) ($row->currency ?? 'PHP')) ?: 'PHP',
            'quantity' => (float) ($row->quantity ?? 1),
            'unit' => trim((string) ($row->unit ?? 'receipt')) ?: 'receipt',
            'status' => trim((string) ($row->status ?? 'Active')) ?: 'Active',
            'notes' => trim((string) ($row->notes ?? '')),
            'preview_data' => $preview,
            'has_file' => (bool) ($row->has_file ?? false),
        ];
    }

    /**
     * Resolve local business date (`YYYY-MM-DD`) without UTC off-by-one shifts.
     *
     * Priority:
     *  1. Explicit `receipt_date` (or `preview_data.receipt_date` / `preview_data.date`):
     *     - Plain `YYYY-MM-DD` (and legacy day/month swap) is kept verbatim as a local calendar date.
     *     - ISO timestamp with explicit offset (`Z` or `+HH:MM`) is converted to business timezone (`Asia/Manila`) before extracting `YYYY-MM-DD`.
     *  2. `scanned_at` timestamp converted from DB UTC to business timezone.
     *  3. `created_at` timestamp converted from DB UTC to business timezone.
     *
     * @return array{year:int,month:int,day:int,date:string}|null
     */
    public function resolveLocalBusinessDate(array $record, DateTimeZone $tz): ?array
    {
        $rawReceiptDate = $record['receipt_date_raw'] ?? '';
        if ($rawReceiptDate !== '') {
            $parsed = $this->parseDateString($rawReceiptDate, $tz, false);
            if ($parsed !== null) {
                return $parsed;
            }
        }

        $scannedAt = $record['scanned_at_raw'] ?? '';
        if ($scannedAt !== '') {
            $parsed = $this->parseDateString($scannedAt, $tz, true);
            if ($parsed !== null) {
                return $parsed;
            }
        }

        $createdAt = $record['created_at_raw'] ?? '';
        if ($createdAt !== '') {
            $parsed = $this->parseDateString($createdAt, $tz, true);
            if ($parsed !== null) {
                return $parsed;
            }
        }

        return null;
    }

    /**
     * Parse a date/datetime string into a validated local business calendar date.
     *
     * @param  bool  $assumeUtcForNaiveTimestamps  Eloquent `scanned_at`/`created_at` columns are stored in app/DB UTC; convert them to $tz.
     * @return array{year:int,month:int,day:int,date:string}|null
     */
    public function parseDateString(string $value, DateTimeZone $tz, bool $assumeUtcForNaiveTimestamps = false): ?array
    {
        $trimmed = trim($value);
        if ($trimmed === '') {
            return null;
        }

        // Case 1: ISO 8601 datetime with explicit timezone suffix (Z or ±HH:MM / ±HHMM)
        if (preg_match('/^\d{4}-\d{1,2}-\d{1,2}[T ]\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})$/i', $trimmed)) {
            try {
                $dt = Carbon::parse($trimmed)->setTimezone($tz);

                return $this->makeValidatedDateParts((int) $dt->year, (int) $dt->month, (int) $dt->day);
            } catch (\Throwable) {
                // Fall through to YMD extraction
            }
        }

        // Case 2: Naive DB datetime (`YYYY-MM-DD HH:MM:SS`) from UTC timestamp columns (`scanned_at` / `created_at`)
        if ($assumeUtcForNaiveTimestamps && preg_match('/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}/', $trimmed)) {
            try {
                $appTz = config('app.timezone', 'UTC') ?: 'UTC';
                $dt = Carbon::parse($trimmed, new DateTimeZone($appTz))->setTimezone($tz);

                return $this->makeValidatedDateParts((int) $dt->year, (int) $dt->month, (int) $dt->day);
            } catch (\Throwable) {
                // Fall through
            }
        }

        // Case 3: Pure local calendar date `YYYY-M-D` (also tolerates legacy `YYYY-DD-MM` when middle > 12)
        if (preg_match('/^(\d{4})[- \/](\d{1,2})[- \/](\d{1,2})(?:\b|T)/', $trimmed, $m)) {
            $year = (int) $m[1];
            $month = (int) $m[2];
            $day = (int) $m[3];

            if ($month > 12 && $day >= 1 && $day <= 12) {
                [$month, $day] = [$day, $month];
            }

            return $this->makeValidatedDateParts($year, $month, $day);
        }

        // Case 4: Slash format `MM/DD/YYYY` occasionally produced by OCR
        if (preg_match('/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/', $trimmed, $m)) {
            $month = (int) $m[1];
            $day = (int) $m[2];
            $year = (int) $m[3];
            if ($month > 12 && $day >= 1 && $day <= 12) {
                [$month, $day] = [$day, $month];
            }

            return $this->makeValidatedDateParts($year, $month, $day);
        }

        return null;
    }

    /**
     * @return array{year:int,month:int,day:int,date:string}|null
     */
    protected function makeValidatedDateParts(int $year, int $month, int $day): ?array
    {
        if ($year < 1970 || $year > 2100 || ! checkdate($month, $day, $year)) {
            return null;
        }

        return [
            'year' => $year,
            'month' => $month,
            'day' => $day,
            'date' => sprintf('%04d-%02d-%02d', $year, $month, $day),
        ];
    }

    /**
     * Classify whether a record belongs in the requested analytics category.
     *
     * Returns the matched bucket kind ('sales', 'expenses', 'consumables', 'other') or null when excluded.
     * Note: `income` is derived (`sales - expenses`), excluding manually typed legacy income rows,
     * consumables, vouchers, and insurance (per KM100 architecture rules in AGENTS.md & incomeAnalytics.js).
     */
    protected function classifyRecordForCategory(array $row, string $requestedCategory): ?string
    {
        $haystack = strtolower(trim($row['category'].' '.$row['category_id']));
        $isSales = str_contains($haystack, 'sale') || str_contains($haystack, 'emission');
        $isExpenses = str_contains($haystack, 'expense');
        $isConsumables = str_contains($haystack, 'consumable');

        return match ($requestedCategory) {
            'sales' => $isSales ? 'sales' : null,
            'expenses' => $isExpenses ? 'expenses' : null,
            'consumables' => $isConsumables ? 'consumables' : null,
            'income' => $isSales ? 'sales' : ($isExpenses ? 'expenses' : null),
            'all' => $isSales ? 'sales' : ($isExpenses ? 'expenses' : ($isConsumables ? 'consumables' : 'other')),
            default => null,
        };
    }

    /**
     * Determine the grouping label for `sales_by_source` and the `source` field on `recorded_entries`
     * so the donut chart and ledger badges always reconcile 1:1.
     */
    protected function resolveSourceLabel(array $rec, string $category): string
    {
        if ($category === 'income') {
            return $rec['bucket_type'] === 'expenses' ? 'Money Out (Expenses)' : 'Money In (Sales)';
        }

        if ($category === 'expenses') {
            $previewCat = trim((string) ($rec['preview_data']['category'] ?? ''));
            $raw = $rec['establishment']
                ?: $rec['supplier']
                ?: ($previewCat !== '' && strcasecmp($previewCat, 'Expenses') !== 0 ? $previewCat : '')
                ?: $rec['sub_category']
                ?: $rec['entity']
                ?: 'Unspecified';

            return $this->prettifyLabel($raw) ?: 'Unspecified';
        }

        if ($category === 'consumables') {
            $raw = $rec['supplier']
                ?: $rec['establishment']
                ?: $rec['entity']
                ?: 'Unspecified';

            return $this->prettifyLabel($raw) ?: 'Unspecified';
        }

        // Default (`sales` / `all`): establishment -> supplier -> entity -> Unspecified
        $raw = $rec['establishment']
            ?: $rec['supplier']
            ?: $rec['entity']
            ?: 'Unspecified';

        return $this->prettifyLabel($raw) ?: 'Unspecified';
    }

    /**
     * Build a normalized entry for `recorded_entries` with cleaned, non-duplicated title/description.
     */
    protected function buildNormalizedEntry(array $rec, string $sourceLabel): array
    {
        $preview = $rec['preview_data'];
        $reference = trim((string) (
            $preview['orSiNo']
            ?? $preview['or_si_no']
            ?? $preview['or_number']
            ?? $preview['itemNo']
            ?? $preview['item_no']
            ?? ''
        ));

        $rawTitle = $rec['title']
            ?: trim((string) ($preview['particulars'] ?? ''))
            ?: $rec['description']
            ?: $this->stripFileExtension($rec['file_name'])
            ?: $rec['establishment']
            ?: 'Entry';

        $cleanTitle = $this->cleanEntryText($rawTitle, $sourceLabel, $rec['entity']);
        if ($cleanTitle === '') {
            $cleanTitle = $this->prettifyLabel($rawTitle) ?: 'Entry';
        }

        $cleanDescription = $this->cleanDescriptionMetadata(
            $rec['description'] !== '' ? $rec['description'] : $rec['notes'],
            $cleanTitle,
            $sourceLabel,
            $rec['entity'],
            $reference
        );

        // Provide a clean primary display description (never empty, no repeated pipe-delimited metadata)
        $displayDescription = $cleanDescription !== '' ? $cleanDescription : $cleanTitle;

        return [
            'id' => $rec['id'],
            'table' => $rec['table'],
            'date' => $rec['business_date'],
            'receipt_date' => $rec['business_date'],
            'title' => $cleanTitle,
            'description' => $displayDescription,
            'subtitle' => $cleanDescription !== '' && strcasecmp($cleanDescription, $cleanTitle) !== 0
                ? $cleanDescription
                : ($reference !== '' && ! str_contains(strtolower($cleanTitle), strtolower($reference)) ? "Ref {$reference}" : ''),
            'reference' => $reference,
            'source' => $sourceLabel,
            'establishment' => $rec['establishment'],
            'supplier' => $rec['supplier'],
            'entity' => $rec['entity'],
            'category' => $rec['category'],
            'category_id' => $rec['category_id'],
            'sub_category' => $rec['sub_category'],
            'amount' => $this->fromCents($rec['signed_cents']),
            'raw_amount' => round($rec['amount'], 2),
            'currency' => $rec['currency'],
            'quantity' => round($rec['quantity'], 2),
            'unit' => $rec['unit'],
            'status' => $rec['status'],
            'file_name' => $rec['file_name'],
            'has_file' => $rec['has_file'],
            'preview_data' => $preview ?: null,
        ];
    }

    /**
     * Strip/deduplicate repeated pipe-delimited OCR/audit metadata (e.g.
     * `Establishment: PETC | Scanned: 2026-12-01 | Date: 2026-12-01 | Category: Sales | Description: ... | Amount: PHP 500`)
     * so `description` contains human-readable particulars without repeating source/date/amount columns.
     */
    public function cleanDescriptionMetadata(
        string $rawText,
        string $cleanTitle,
        string $sourceLabel,
        string $entity,
        string $reference
    ): string {
        $trimmed = trim($rawText);
        if ($trimmed === '') {
            return '';
        }

        $segments = preg_split('/\s*\|\s*/', $trimmed) ?: [];
        $kept = [];
        $seen = [];

        $metadataNoisePattern = '/^(establishment|supplier|scanned|date|receipt\s*date|classification|category|entity|branch|amount|total|status)\s*:/i';

        foreach ($segments as $segment) {
            $seg = trim($segment, " \t\n\r\0\x0B.");
            if ($seg === '') {
                continue;
            }

            if (preg_match($metadataNoisePattern, $seg)) {
                continue;
            }

            if (preg_match('/^(?:or\/si(?:\s*no)?|reference|ref|invoice)\s*:\s*(.+)$/i', $seg, $m)) {
                $refVal = trim($m[1]);
                if ($reference === '' && $refVal !== '') {
                    $reference = $refVal;
                }

                continue;
            }

            if (preg_match('/^description\s*:\s*(.+)$/i', $seg, $m)) {
                $seg = trim($m[1]);
            }

            // Strip trailing inline quantity/price parenthetical only if it duplicates structured columns? Keep item info readable, just clean underscores
            $seg = $this->cleanEntryText($seg, $sourceLabel, $entity);
            if ($seg === '') {
                continue;
            }

            $norm = strtolower($seg);
            if (isset($seen[$norm])) {
                continue;
            }
            if ($sourceLabel !== '' && $norm === strtolower($sourceLabel)) {
                continue;
            }
            if ($entity !== '' && $norm === strtolower($entity)) {
                continue;
            }

            $seen[$norm] = true;
            $kept[] = $seg;
        }

        $combined = implode(' • ', $kept);
        if ($combined === '' && $reference !== '' && ! str_contains(strtolower($cleanTitle), strtolower($reference))) {
            return "Ref {$reference}";
        }

        return $combined;
    }

    /**
     * Clean raw title/segment by converting underscores, collapsing repeated source prefixes
     * (e.g. `PETC Center - PETC Center - Emission Test` -> `Emission Test`), and normalizing casing.
     */
    protected function cleanEntryText(string $text, string $sourceLabel, string $entity): string
    {
        $pretty = $this->prettifyLabel($text);
        if ($pretty === '') {
            return '';
        }

        // Deduplicate dash/bullet separated segments and strip repeated source/entity prefixes when descriptive parts remain
        $parts = preg_split('/\s+(?:[-–—]|•)\s+/', $pretty) ?: [$pretty];
        $deduped = [];
        $seen = [];

        foreach ($parts as $part) {
            $p = trim($part);
            if ($p === '') {
                continue;
            }
            $norm = strtolower($p);
            if (isset($seen[$norm])) {
                continue;
            }
            $seen[$norm] = true;
            $deduped[] = $p;
        }

        while (
            count($deduped) > 1
            && (
                ($sourceLabel !== '' && strcasecmp($deduped[0], $sourceLabel) === 0)
                || ($entity !== '' && strcasecmp($deduped[0], $entity) === 0)
            )
        ) {
            array_shift($deduped);
        }

        if (empty($deduped)) {
            return $pretty;
        }

        return implode(' – ', $deduped);
    }

    /**
     * Aggregate top products from `preview_data` (`lineItems` / `line_items` / `items`)
     * for the selected month's records, falling back to structured consumable/item rows when applicable.
     */
    protected function buildTopProducts(array $monthRecords, string $category, int $limit = 10): array
    {
        $products = [];

        foreach ($monthRecords as $rec) {
            if ($category === 'income' && $rec['bucket_type'] !== 'sales') {
                continue;
            }

            $preview = $rec['preview_data'];
            $lines = null;
            if (isset($preview['lineItems']) && is_array($preview['lineItems'])) {
                $lines = $preview['lineItems'];
            } elseif (isset($preview['line_items']) && is_array($preview['line_items'])) {
                $lines = $preview['line_items'];
            } elseif (isset($preview['items']) && is_array($preview['items'])) {
                $lines = $preview['items'];
            }

            if (is_array($lines) && count($lines) > 0) {
                foreach ($lines as $line) {
                    if (! is_array($line)) {
                        continue;
                    }
                    $rawName = trim((string) ($line['name'] ?? $line['item'] ?? $line['particulars'] ?? $line['description'] ?? ''));
                    if ($rawName === '') {
                        continue;
                    }

                    $displayName = $this->prettifyLabel($rawName);
                    $normKey = strtolower($displayName);

                    $qty = (float) ($line['qty'] ?? $line['quantity'] ?? 0);
                    if (! is_finite($qty) || $qty <= 0) {
                        $qty = 1.0;
                    }

                    $unitPrice = isset($line['unitPrice']) || isset($line['unit_price']) || isset($line['price'])
                        ? (float) ($line['unitPrice'] ?? $line['unit_price'] ?? $line['price'])
                        : 0.0;

                    $rawLineTotal = isset($line['amount']) || isset($line['total'])
                        ? (float) ($line['amount'] ?? $line['total'])
                        : ($unitPrice > 0 ? $qty * $unitPrice : 0.0);

                    if (! is_finite($rawLineTotal) || $rawLineTotal < 0) {
                        $rawLineTotal = 0.0;
                    }

                    if (! isset($products[$normKey])) {
                        $products[$normKey] = [
                            'name' => $displayName,
                            'revenue_cents' => 0,
                            'units' => 0.0,
                        ];
                    }

                    $products[$normKey]['revenue_cents'] += $this->toCents($rawLineTotal);
                    $products[$normKey]['units'] += $qty;
                }
            } elseif ($category === 'consumables' || ! empty($preview['particulars'])) {
                $rawName = trim((string) ($preview['particulars'] ?? $rec['title'] ?? ''));
                if ($rawName === '') {
                    continue;
                }
                $displayName = $this->prettifyLabel($rawName);
                $normKey = strtolower($displayName);
                $qty = $rec['quantity'] > 0 ? (float) $rec['quantity'] : 1.0;

                if (! isset($products[$normKey])) {
                    $products[$normKey] = [
                        'name' => $displayName,
                        'revenue_cents' => 0,
                        'units' => 0.0,
                    ];
                }
                $products[$normKey]['revenue_cents'] += max(0, $rec['signed_cents']);
                $products[$normKey]['units'] += $qty;
            }
        }

        $list = array_values($products);
        usort($list, function (array $a, array $b): int {
            if ($b['revenue_cents'] !== $a['revenue_cents']) {
                return $b['revenue_cents'] <=> $a['revenue_cents'];
            }
            if ($b['units'] !== $a['units']) {
                return $b['units'] <=> $a['units'];
            }

            return strcasecmp($a['name'], $b['name']);
        });

        $list = array_slice($list, 0, $limit);

        return array_map(function (array $item): array {
            $revenue = $this->fromCents($item['revenue_cents']);
            $units = round($item['units'], 2);
            if (floor($units) == $units) {
                $units = (int) $units;
            }
            $avgUnitPrice = $item['units'] > 0
                ? round($revenue / $item['units'], 2)
                : 0.0;

            return [
                'name' => $item['name'],
                'revenue' => $revenue,
                'units' => $units,
                'avg_unit_price' => $avgUnitPrice,
            ];
        }, $list);
    }

    /**
     * Clean underscore-separated filenames/labels into Title/Sentence case while preserving KM100 acronyms.
     */
    public function prettifyLabel(?string $value): string
    {
        if ($value === null) {
            return '';
        }
        $cleaned = preg_replace('/_+/', ' ', $value) ?? $value;
        $cleaned = trim((string) preg_replace('/\s+/', ' ', $cleaned));
        if ($cleaned === '') {
            return '';
        }

        $words = explode(' ', $cleaned);
        $out = [];
        foreach ($words as $word) {
            if ($word === '' || strlen($word) < 2) {
                $out[] = $word;

                continue;
            }
            $upper = strtoupper($word);
            $strippedAlpha = preg_replace('/[^A-Z0-9]/', '', $upper) ?? '';
            if (in_array($strippedAlpha, self::KEEP_ACRONYMS, true)) {
                $out[] = str_replace(strtolower($strippedAlpha), $strippedAlpha, $word) === $word && $word === $upper
                    ? $word
                    : preg_replace('/'.preg_quote($strippedAlpha, '/').'/i', $strippedAlpha, $word);

                continue;
            }
            $isAllCaps = ($word === $upper) && (bool) preg_match('/[A-Z]/', $word);
            if ($isAllCaps) {
                $out[] = ucfirst(strtolower($word));
            } else {
                $out[] = $word;
            }
        }

        return implode(' ', $out);
    }

    protected function stripFileExtension(string $fileName): string
    {
        return (string) preg_replace('/\.[a-z0-9]{2,5}$/i', '', trim($fileName));
    }

    protected function inferEntityFromTable(string $tableName): ?string
    {
        $tbl = strtolower($tableName);
        if (str_starts_with($tbl, 'petc_')) {
            return 'PETC';
        }
        if (str_starts_with($tbl, 'knoah_mari_')) {
            return 'Knoah Mari';
        }
        if (str_starts_with($tbl, 'red_goose_')) {
            return 'Red Goose';
        }
        if (str_starts_with($tbl, 'stc_')) {
            return 'STC';
        }

        return null;
    }

    protected function canonicalEntity(string $entity): string
    {
        $lower = strtolower(trim($entity));

        return match (true) {
            $lower === 'petc' => 'PETC',
            $lower === 'knoah mari' || $lower === 'knoah_mari' || $lower === 'knoah-mari' => 'Knoah Mari',
            $lower === 'red goose' || $lower === 'red_goose' || $lower === 'red-goose' => 'Red Goose',
            $lower === 'stc' => 'STC',
            default => trim($entity),
        };
    }

    protected function decodeJsonArray(mixed $raw): array
    {
        if (is_array($raw)) {
            return $raw;
        }
        if (is_string($raw) && $raw !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return [];
    }

    protected function resolveBusinessTimezone(): DateTimeZone
    {
        $configured = env('BUSINESS_TIMEZONE', self::BUSINESS_TIMEZONE);
        try {
            return new DateTimeZone(is_string($configured) && $configured !== '' ? $configured : self::BUSINESS_TIMEZONE);
        } catch (\Throwable) {
            return new DateTimeZone(self::BUSINESS_TIMEZONE);
        }
    }

    protected function toCents(float $amount): int
    {
        if (! is_finite($amount)) {
            return 0;
        }

        return (int) round($amount * 100);
    }

    protected function fromCents(int $cents): float
    {
        return round($cents / 100, 2);
    }
}
