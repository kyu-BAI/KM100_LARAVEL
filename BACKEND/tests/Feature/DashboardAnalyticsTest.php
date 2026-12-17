<?php

namespace Tests\Feature;

use App\Models\InventoryItem;
use App\Models\KnoahMariSalesReceipt;
use App\Models\PetcExpenseReceipt;
use App\Models\PetcSalesReceipt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DashboardAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected User $petcEmployee;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name' => 'System Administrator',
            'email' => 'admin@km100.ph',
            'password' => Hash::make('Admin123!'),
            'role' => 'admin',
            'branch' => 'All',
            'department' => 'Administration',
            'is_active' => true,
        ]);

        $this->petcEmployee = User::create([
            'name' => 'PETC Staff',
            'email' => 'petc@km100.ph',
            'password' => Hash::make('Staff123!'),
            'role' => 'employee',
            'branch' => 'PETC',
            'department' => 'PETC',
            'is_active' => true,
        ]);
    }

    /**
     * Assert the core mathematical invariant across all dashboard sections:
     * sum(daily_totals) === sum(weekly_totals) === monthly_total[selectedMonth] === sum(sales_by_source) === sum(recorded_entries) === totals.month_total
     */
    protected function assertMathematicalInvariant(array $data, int $selectedMonth): void
    {
        $dailySum = round(array_sum(array_column($data['daily_trend'], 'total')), 2);
        $weeklySum = round(array_sum(array_column($data['weekly_overview'], 'total')), 2);
        $monthlySelected = round((float) $data['monthly_overview'][$selectedMonth - 1]['total'], 2);
        $sourceSum = round(array_sum(array_column($data['sales_by_source'], 'total')), 2);
        $entriesSum = round(array_sum(array_column($data['recorded_entries'], 'amount')), 2);
        $monthTotal = round((float) $data['totals']['month_total'], 2);

        $this->assertSame($monthTotal, $dailySum, 'sum(daily_trend) must equal totals.month_total');
        $this->assertSame($monthTotal, $weeklySum, 'sum(weekly_overview) must equal totals.month_total');
        $this->assertSame($monthTotal, $monthlySelected, 'monthly_overview[selectedMonth] must equal totals.month_total');
        $this->assertSame($monthTotal, $sourceSum, 'sum(sales_by_source) must equal totals.month_total');
        $this->assertSame($monthTotal, $entriesSum, 'sum(recorded_entries) must equal totals.month_total');

        $dailyCount = array_sum(array_column($data['daily_trend'], 'count'));
        $weeklyCount = array_sum(array_column($data['weekly_overview'], 'count'));
        $monthlySelectedCount = (int) $data['monthly_overview'][$selectedMonth - 1]['count'];
        $sourceCount = array_sum(array_column($data['sales_by_source'], 'count'));
        $entriesCount = count($data['recorded_entries']);

        $this->assertSame($entriesCount, $dailyCount);
        $this->assertSame($entriesCount, $weeklyCount);
        $this->assertSame($entriesCount, $monthlySelectedCount);
        $this->assertSame($entriesCount, $sourceCount);
        $this->assertSame($entriesCount, $data['totals']['entry_count']);
    }

    public function test_mathematical_invariant_holds_across_populated_month_zero_record_month_and_february(): void
    {
        // Populate December 2026 records across multiple days, weeks, sources, and mirrored tables
        $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/receipts', [
            'table' => 'petc_sales_receipts',
            'file_name' => 'Scanned_SALES_1001.jpg',
            'title' => 'PETC Testing Center - PETC Testing Center - Diesel Emission Test',
            'establishment' => 'PETC Testing Center',
            'receipt_date' => '2026-12-01',
            'description' => 'Establishment: PETC Testing Center | Scanned: 2026-12-01 | Date: 2026-12-01 | Category: Sales | Description: Diesel Emission Test | Amount: PHP 550 | Reference: 1001.',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'PETC',
            'amount' => 550.25,
            'preview_data' => [
                'orSiNo' => '1001',
                'lineItems' => [
                    ['name' => 'DIESEL_EMISSION_TEST', 'qty' => 1, 'amount' => 550.25],
                ],
            ],
        ])->assertStatus(201);

        $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/receipts', [
            'table' => 'petc_sales_receipts',
            'file_name' => 'Scanned_SALES_1002.jpg',
            'title' => 'Scanned_SALES_1002',
            'establishment' => 'PETC Testing Center',
            'receipt_date' => '2026-12-14',
            'description' => 'Gasoline Emission & LTO Inspection',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'PETC',
            'amount' => 1200.50,
            'preview_data' => [
                'or_number' => '1002',
                'line_items' => [
                    ['name' => 'Gasoline Emission Test', 'quantity' => 2, 'total' => 900.50],
                    ['name' => 'DIESEL_EMISSION_TEST', 'quantity' => 1, 'total' => 300.00],
                ],
            ],
        ])->assertStatus(201);

        $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/receipts', [
            'table' => 'knoah_mari_sales_receipts',
            'file_name' => 'SALES-KM-2026-12-29.jpg',
            'title' => 'Knoah Mari Store Sales',
            'establishment' => 'Knoah Mari Café',
            'receipt_date' => '2026-12-29',
            'description' => 'Catering & Beverages',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'Knoah Mari',
            'amount' => 3499.75,
        ])->assertStatus(201);

        // Also seed a February 2026 record (28 days -> 4 weekly buckets: 1-7, 8-14, 15-21, 22-28)
        $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/receipts', [
            'table' => 'red_goose_sales_receipts',
            'file_name' => 'SALES-RG-2026-02-28.jpg',
            'title' => 'Red Goose End of Feb Sale',
            'establishment' => 'Red Goose Retail',
            'receipt_date' => '2026-02-28',
            'description' => 'Retail package sale',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'Red Goose',
            'amount' => 880.00,
        ])->assertStatus(201);

        // 1. Verify populated month: December 2026 (all branches)
        // Note: postJson mirrors dedicated rows into inventory_items; AnalyticsService must NOT double-count mirrored rows!
        $decRes = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/dashboard/analytics?year=2026&month=12&category=sales');

        $decRes->assertStatus(200)->assertJsonPath('success', true);
        $decData = $decRes->json('data');

        $this->assertCount(31, $decData['daily_trend']);
        $this->assertCount(5, $decData['weekly_overview']);
        $this->assertCount(12, $decData['monthly_overview']);
        $this->assertSame([1, 7], [$decData['weekly_overview'][0]['start_day'], $decData['weekly_overview'][0]['end_day']]);
        $this->assertSame([8, 14], [$decData['weekly_overview'][1]['start_day'], $decData['weekly_overview'][1]['end_day']]);
        $this->assertSame([15, 21], [$decData['weekly_overview'][2]['start_day'], $decData['weekly_overview'][2]['end_day']]);
        $this->assertSame([22, 28], [$decData['weekly_overview'][3]['start_day'], $decData['weekly_overview'][3]['end_day']]);
        $this->assertSame([29, 31], [$decData['weekly_overview'][4]['start_day'], $decData['weekly_overview'][4]['end_day']]);

        // Exact expected sum: 550.25 + 1200.50 + 3499.75 = 5250.50 (no mirror duplication)
        $this->assertSame(5250.5, (float) $decData['totals']['month_total']);
        $this->assertSame(3, $decData['totals']['entry_count']);
        $this->assertSame(3, $decData['totals']['active_days']);
        $this->assertSame(1750.17, (float) $decData['totals']['daily_average']);
        $this->assertSame('2026-12-29', $decData['totals']['best_day']['date']);
        $this->assertMathematicalInvariant($decData, 12);

        // Check top_products aggregation from preview_data lineItems / line_items
        $this->assertCount(2, $decData['top_products']);
        $this->assertSame('Gasoline Emission Test', $decData['top_products'][0]['name']);
        $this->assertSame(900.5, (float) $decData['top_products'][0]['revenue']);
        $this->assertSame(2, $decData['top_products'][0]['units']);
        $this->assertSame(450.25, (float) $decData['top_products'][0]['avg_unit_price']);

        $this->assertSame('Diesel Emission Test', $decData['top_products'][1]['name']);
        $this->assertSame(850.25, (float) $decData['top_products'][1]['revenue']);
        $this->assertSame(2, $decData['top_products'][1]['units']);

        // Check clean description metadata stripping on entry 1001
        $entry1001 = collect($decData['recorded_entries'])->firstWhere('reference', '1001');
        $this->assertNotNull($entry1001);
        $this->assertSame('Diesel Emission Test', $entry1001['description']);
        $this->assertSame('Diesel Emission Test', $entry1001['title']);
        $this->assertStringNotContainsString('Establishment:', $entry1001['description']);
        $this->assertStringNotContainsString('Amount:', $entry1001['description']);

        // 2. Verify zero-record month: November 2026 (0 records, 30 days)
        $novRes = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/dashboard/analytics?year=2026&month=11&category=sales');

        $novRes->assertStatus(200);
        $novData = $novRes->json('data');

        $this->assertCount(30, $novData['daily_trend']);
        $this->assertCount(5, $novData['weekly_overview']);
        $this->assertSame([29, 30], [$novData['weekly_overview'][4]['start_day'], $novData['weekly_overview'][4]['end_day']]);
        $this->assertSame(0, $novData['totals']['entry_count']);
        $this->assertSame(0.0, (float) $novData['totals']['month_total']);
        $this->assertSame(0, $novData['totals']['active_days']);
        $this->assertSame(0.0, (float) $novData['totals']['daily_average']);
        $this->assertNull($novData['totals']['best_day']);
        $this->assertSame([], $novData['sales_by_source']);
        $this->assertSame([], $novData['top_products']);
        $this->assertSame([], $novData['recorded_entries']);
        // Monthly overview for 2026 still carries Feb (880) and Dec (5250.5) while Nov is 0
        $this->assertSame(880.0, (float) $novData['monthly_overview'][1]['total']);
        $this->assertSame(0.0, (float) $novData['monthly_overview'][10]['total']);
        $this->assertSame(5250.5, (float) $novData['monthly_overview'][11]['total']);
        $this->assertMathematicalInvariant($novData, 11);

        // 3. Verify February 2026 (28 days -> strictly 4 weekly buckets, no stub 5th week)
        $febRes = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/dashboard/analytics?year=2026&month=2&category=sales');

        $febRes->assertStatus(200);
        $febData = $febRes->json('data');
        $this->assertCount(28, $febData['daily_trend']);
        $this->assertCount(4, $febData['weekly_overview']);
        $this->assertSame([22, 28], [$febData['weekly_overview'][3]['start_day'], $febData['weekly_overview'][3]['end_day']]);
        $this->assertSame(880.0, (float) $febData['totals']['month_total']);
        $this->assertMathematicalInvariant($febData, 2);
    }

    public function test_timezone_boundary_dates_on_first_and_last_day_of_month_do_not_shift(): void
    {
        // Case A: Explicit YYYY-MM-DD on the 1st and 31st of May 2026
        PetcSalesReceipt::create([
            'file_name' => 'MAY_FIRST_LOCAL.jpg',
            'title' => 'First of May Morning Sale',
            'establishment' => 'PETC',
            'receipt_date' => '2026-05-01',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'PETC',
            'amount' => 100.00,
        ]);

        PetcSalesReceipt::create([
            'file_name' => 'MAY_LAST_LOCAL.jpg',
            'title' => 'Last of May Evening Sale',
            'establishment' => 'PETC',
            'receipt_date' => '2026-05-31',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'PETC',
            'amount' => 200.00,
        ]);

        // Case B: UTC ISO timestamp `2026-04-30T16:30:00Z` is `2026-05-01 00:30:00` in Asia/Manila (+08:00) -> MUST land in May 1!
        PetcSalesReceipt::create([
            'file_name' => 'UTC_APRIL_30_LATE_IS_MAY_1_MANILA.jpg',
            'title' => 'After Midnight Manila Sale',
            'establishment' => 'PETC',
            'receipt_date' => '2026-04-30T16:30:00Z',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'PETC',
            'amount' => 300.00,
        ]);

        // Case C: Record with empty receipt_date, whose UTC `scanned_at` is `2026-05-31 15:45:00` UTC
        // (`2026-05-31 23:45:00` Asia/Manila) -> MUST stay in May 31, NOT shift to June 1!
        PetcSalesReceipt::create([
            'file_name' => 'UTC_MAY_31_SCANNED_AT_STAY_MAY_31.jpg',
            'title' => 'Late Night May 31 Scan',
            'establishment' => 'PETC',
            'receipt_date' => '',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'PETC',
            'amount' => 400.00,
            'scanned_at' => '2026-05-31 15:45:00',
        ]);

        // Case D: Record with UTC `2026-05-31T16:15:00Z` (`2026-06-01 00:15:00` Asia/Manila) -> MUST land in June 1, NOT May 31!
        PetcSalesReceipt::create([
            'file_name' => 'UTC_MAY_31_1615Z_IS_JUNE_1_MANILA.jpg',
            'title' => 'Early June 1 Manila Sale',
            'establishment' => 'PETC',
            'receipt_date' => '2026-05-31T16:15:00Z',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'PETC',
            'amount' => 999.00,
        ]);

        $mayRes = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/dashboard/analytics?year=2026&month=5&category=sales');
        $mayRes->assertStatus(200);
        $mayData = $mayRes->json('data');

        // Day 1 should have Case A (100) + Case B (300) = 400
        $this->assertSame(400.0, (float) $mayData['daily_trend'][0]['total']);
        $this->assertSame(2, $mayData['daily_trend'][0]['count']);

        // Day 31 should have Case A2 (200) + Case C (400) = 600 (Case D is in June)
        $this->assertSame(600.0, (float) $mayData['daily_trend'][30]['total']);
        $this->assertSame(2, $mayData['daily_trend'][30]['count']);

        $this->assertSame(1000.0, (float) $mayData['totals']['month_total']);
        $this->assertMathematicalInvariant($mayData, 5);

        // June 2026 should have Case D (999) on Day 1
        $juneRes = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/dashboard/analytics?year=2026&month=6&category=sales');
        $juneRes->assertStatus(200);
        $juneData = $juneRes->json('data');

        $this->assertSame(999.0, (float) $juneData['daily_trend'][0]['total']);
        $this->assertSame(999.0, (float) $juneData['totals']['month_total']);
        $this->assertMathematicalInvariant($juneData, 6);
    }

    public function test_employee_branch_scoping_and_derived_income_invariant(): void
    {
        // Seed PETC sales (2000) + PETC expense (650) + Knoah Mari sales (5000) in October 2026
        PetcSalesReceipt::create([
            'file_name' => 'PETC_OCT_SALE.jpg',
            'title' => 'PETC Emission Sale',
            'establishment' => 'PETC Center',
            'receipt_date' => '2026-10-10',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'PETC',
            'amount' => 2000.00,
        ]);

        PetcExpenseReceipt::create([
            'file_name' => 'PETC_OCT_EXP.jpg',
            'title' => 'Meralco Electric Bill',
            'establishment' => 'Meralco',
            'receipt_date' => '2026-10-12',
            'category' => 'Expenses',
            'category_id' => 'expenses',
            'entity' => 'PETC',
            'amount' => 650.00,
        ]);

        KnoahMariSalesReceipt::create([
            'file_name' => 'KM_OCT_SALE.jpg',
            'title' => 'Knoah Mari Sale',
            'establishment' => 'Knoah Mari',
            'receipt_date' => '2026-10-10',
            'category' => 'Sales',
            'category_id' => 'sales',
            'entity' => 'Knoah Mari',
            'amount' => 5000.00,
        ]);

        // Legacy manual income row in inventory_items must be ignored in derived income (`sales - expenses`)
        InventoryItem::create([
            'file_name' => 'INC_LEGACY.jpg',
            'title' => 'Legacy Manual Income',
            'establishment' => 'PETC',
            'receipt_date' => '2026-10-15',
            'category' => 'Income',
            'category_id' => 'income',
            'entity' => 'PETC',
            'amount' => 9999.00,
        ]);

        // PETC employee attempting to request `entity=Knoah Mari` is still server-scoped to PETC
        $empRes = $this->actingAs($this->petcEmployee, 'sanctum')
            ->getJson('/api/v1/dashboard/analytics?year=2026&month=10&entity=Knoah%20Mari&category=income');

        $empRes->assertStatus(200);
        $empData = $empRes->json('data');

        $this->assertSame('PETC', $empData['filters']['entity']);
        // Derived net income for PETC: 2000.00 - 650.00 = 1350.00
        $this->assertSame(1350.0, (float) $empData['totals']['month_total']);
        $this->assertSame(2, $empData['totals']['entry_count']);
        $this->assertMathematicalInvariant($empData, 10);
    }
}
