<?php

namespace Tests\Feature;

use App\Models\InventoryItem;
use App\Models\KnoahMariExpenseReceipt;
use App\Models\PetcSalesReceipt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ImportReceiptsTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $employee;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name' => 'System Admin',
            'email' => 'admin-import@km100.ph',
            'password' => Hash::make('Admin123!'),
            'role' => 'admin',
            'branch' => 'All',
            'department' => 'Administration',
            'is_active' => true,
        ]);

        $this->employee = User::create([
            'name' => 'PETC Staff',
            'email' => 'staff-import@km100.ph',
            'password' => Hash::make('Staff123!'),
            'role' => 'employee',
            'branch' => 'PETC',
            'department' => 'PETC',
            'is_active' => true,
        ]);
    }

    public function test_employee_cannot_import_records(): void
    {
        $response = $this->actingAs($this->employee, 'sanctum')->postJson('/api/v1/receipts/import', [
            'entity' => 'PETC',
            'entry_type' => 'sales',
            'rows' => [
                [
                    'receipt_date' => '2026-12-10',
                    'description' => 'Emission Testing Batch',
                    'establishment' => 'PETC',
                    'or_number' => 'OR-101',
                    'amount' => 1500,
                ],
            ],
        ]);

        $response->assertStatus(403);
        $this->assertEquals(0, PetcSalesReceipt::count());
    }

    public function test_admin_can_import_sales_and_expenses_with_mirror_and_duplicate_skip(): void
    {
        $salesPayload = [
            'entity' => 'PETC',
            'entry_type' => 'sales',
            'skip_duplicates' => true,
            'rows' => [
                [
                    'receipt_date' => '2026-12-05',
                    'description' => 'Emission Testing Morning Batch',
                    'establishment' => 'PETC',
                    'or_number' => 'OR-1001',
                    'amount' => 2400.50,
                ],
                [
                    'receipt_date' => '2026-12-06',
                    'description' => 'Emission Testing Afternoon Batch',
                    'establishment' => 'PETC',
                    'or_number' => 'OR-1002',
                    'amount' => 1600.00,
                ],
            ],
        ];

        $res1 = $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/receipts/import', $salesPayload);
        $res1->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'imported_count' => 2,
                    'skipped_count' => 0,
                    'total_amount' => 4000.5,
                    'table' => 'petc_sales_receipts',
                ],
            ]);

        $this->assertEquals(2, PetcSalesReceipt::count());
        $this->assertEquals(2, InventoryItem::where('entity', 'PETC')->where('category_id', 'sales')->count());

        // Re-importing same rows skips duplicates, while importing a new row succeeds
        $salesPayload['rows'][] = [
            'receipt_date' => '2026-12-07',
            'description' => 'Sunday Walk-in',
            'establishment' => 'PETC',
            'or_number' => 'OR-1003',
            'amount' => 500.00,
        ];

        $res2 = $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/receipts/import', $salesPayload);
        $res2->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'imported_count' => 1,
                    'skipped_count' => 2,
                    'total_amount' => 500.0,
                ],
            ]);

        $this->assertEquals(3, PetcSalesReceipt::count());

        // Import Expenses for Knoah Mari
        $expRes = $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/receipts/import', [
            'entity' => 'Knoah Mari',
            'entry_type' => 'expenses',
            'rows' => [
                [
                    'receipt_date' => '2026-12-08',
                    'description' => 'Electricity Bill',
                    'establishment' => 'VECO',
                    'or_number' => 'INV-908',
                    'amount' => 3200.00,
                ],
            ],
        ]);

        $expRes->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'imported_count' => 1,
                    'table' => 'knoah_mari_expense_receipts',
                    'total_amount' => 3200.0,
                ],
            ]);

        $this->assertEquals(1, KnoahMariExpenseReceipt::count());
        $this->assertEquals(1, InventoryItem::where('entity', 'Knoah Mari')->where('category_id', 'expenses')->count());
    }

    public function test_import_validates_dates_and_positive_amounts(): void
    {
        $res = $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/receipts/import', [
            'entity' => 'Red Goose',
            'entry_type' => 'expenses',
            'rows' => [
                [
                    'receipt_date' => 'invalid-date',
                    'amount' => 0,
                ],
            ],
        ]);

        $res->assertStatus(422)
            ->assertJsonValidationErrors(['rows.0.receipt_date', 'rows.0.amount']);
    }
}
