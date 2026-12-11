<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class TicketTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $petcManager;
    protected User $stcManager;
    protected User $regularStaff;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@km100.ph',
            'password' => Hash::make('Admin123!'),
            'role' => 'admin',
            'branch' => 'All',
            'department' => 'Administration',
            'is_active' => true,
        ]);

        $this->petcManager = User::create([
            'name' => 'PETC Manager',
            'email' => 'petc.manager@km100.ph',
            'password' => Hash::make('Manager123!'),
            'role' => 'employee',
            'position' => 'Manager',
            'branch' => 'PETC',
            'department' => 'PETC',
            'is_active' => true,
        ]);

        $this->stcManager = User::create([
            'name' => 'STC Manager',
            'email' => 'stc.manager@km100.ph',
            'password' => Hash::make('Manager123!'),
            'role' => 'employee',
            'position' => 'Manager',
            'branch' => 'STC',
            'department' => 'STC',
            'is_active' => true,
        ]);

        $this->regularStaff = User::create([
            'name' => 'Regular Staff',
            'email' => 'staff@km100.ph',
            'password' => Hash::make('Staff123!'),
            'role' => 'employee',
            'position' => 'Staff',
            'branch' => 'PETC',
            'department' => 'PETC',
            'is_active' => true,
        ]);
    }

    public function test_manager_can_open_ticket_without_storing_receipt_data_until_approved(): void
    {
        $res = $this->actingAs($this->petcManager, 'sanctum')
            ->postJson('/api/v1/tickets', [
                'ticket_type' => 'sales',
                'title' => 'PETC Daily Sales Dec 10',
                'establishment' => 'PETC Main',
                'receipt_date' => '2026-12-10',
                'amount' => 12500.50,
                'description' => 'Emission testing daily sales',
                'manager_notes' => 'Please verify end-of-day tally',
            ]);

        $res->assertStatus(201)
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.branch', 'PETC')
            ->assertJsonPath('data.ticket_type', 'sales')
            ->assertJsonPath('data.target_table', 'petc_sales_receipts')
            ->assertJsonPath('data.stored_receipt_id', null);

        // Data MUST NOT be stored in receipt tables yet
        $this->assertDatabaseCount('petc_sales_receipts', 0);
        $this->assertDatabaseCount('inventory_items', 0);
    }

    public function test_non_manager_staff_cannot_open_or_list_tickets(): void
    {
        $this->actingAs($this->regularStaff, 'sanctum')
            ->postJson('/api/v1/tickets', [
                'ticket_type' => 'expenses',
                'title' => 'Unauthorized',
                'receipt_date' => '2026-12-10',
                'amount' => 500,
            ])
            ->assertStatus(403);

        $this->actingAs($this->regularStaff, 'sanctum')
            ->getJson('/api/v1/tickets')
            ->assertStatus(403);
    }

    public function test_manager_cannot_approve_reject_or_close_tickets(): void
    {
        $createRes = $this->actingAs($this->petcManager, 'sanctum')
            ->postJson('/api/v1/tickets', [
                'ticket_type' => 'income',
                'title' => 'PETC Income',
                'receipt_date' => '2026-12-10',
                'amount' => 3000,
            ]);
        $ticketId = $createRes->json('data.id');

        $this->actingAs($this->petcManager, 'sanctum')
            ->postJson("/api/v1/tickets/{$ticketId}/approve")
            ->assertStatus(403);

        $this->actingAs($this->petcManager, 'sanctum')
            ->postJson("/api/v1/tickets/{$ticketId}/reject")
            ->assertStatus(403);

        $this->actingAs($this->petcManager, 'sanctum')
            ->postJson("/api/v1/tickets/{$ticketId}/close")
            ->assertStatus(403);
    }

    public function test_admin_can_approve_and_close_ticket_storing_data_and_sending_confirmation(): void
    {
        $createRes = $this->actingAs($this->stcManager, 'sanctum')
            ->postJson('/api/v1/tickets', [
                'ticket_type' => 'expenses',
                'title' => 'STC Utilities',
                'establishment' => 'MERALCO',
                'receipt_date' => '2026-12-10',
                'amount' => 4200.75,
                'description' => 'Monthly electricity bill',
            ]);
        $createRes->assertStatus(201);
        $ticketId = $createRes->json('data.id');

        // Still not stored before approval
        $this->assertDatabaseCount('stc_expense_receipts', 0);

        // Admin approves (without closing yet)
        $approveRes = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/tickets/{$ticketId}/approve", [
                'admin_notes' => 'Verified against OR',
            ]);

        $approveRes->assertStatus(200)
            ->assertJsonPath('data.status', 'approved');

        $storedId = $approveRes->json('data.stored_receipt_id');
        $this->assertNotEmpty($storedId);
        $this->assertDatabaseHas('stc_expense_receipts', ['id' => $storedId, 'entity' => 'STC']);
        $this->assertDatabaseHas('inventory_items', ['id' => $storedId, 'entity' => 'STC']);

        // Admin closes the ticket -> sends confirmation message to manager
        $closeRes = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/tickets/{$ticketId}/close");

        $closeRes->assertStatus(200)
            ->assertJsonPath('data.status', 'closed');
        $this->assertNotEmpty($closeRes->json('data.confirmation_message'));

        // STC Manager sees the confirmation message and can acknowledge it
        $listRes = $this->actingAs($this->stcManager, 'sanctum')->getJson('/api/v1/tickets');
        $listRes->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'closed');

        $ackRes = $this->actingAs($this->stcManager, 'sanctum')
            ->postJson("/api/v1/tickets/{$ticketId}/acknowledge");
        $ackRes->assertStatus(200);
        $this->assertNotNull($ackRes->json('data.confirmation_read_at'));
    }

    public function test_admin_reject_and_close_never_stores_receipt_data(): void
    {
        $createRes = $this->actingAs($this->petcManager, 'sanctum')
            ->postJson('/api/v1/tickets', [
                'ticket_type' => 'sales',
                'title' => 'Duplicate Sales Entry',
                'receipt_date' => '2026-12-10',
                'amount' => 999.00,
            ]);
        $ticketId = $createRes->json('data.id');

        $rejectRes = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/tickets/{$ticketId}/reject", [
                'admin_notes' => 'Duplicate entry',
                'close_ticket' => true,
            ]);

        $rejectRes->assertStatus(200)
            ->assertJsonPath('data.status', 'closed')
            ->assertJsonPath('data.stored_receipt_id', null);
        $this->assertStringContainsString('declined', strtolower($rejectRes->json('data.confirmation_message')));
        $this->assertDatabaseCount('petc_sales_receipts', 0);
        $this->assertDatabaseCount('inventory_items', 0);
    }

    public function test_cross_manager_isolation_and_invalid_state_transitions(): void
    {
        $petcRes = $this->actingAs($this->petcManager, 'sanctum')
            ->postJson('/api/v1/tickets', [
                'ticket_type' => 'sales',
                'title' => 'PETC Isolated Ticket',
                'receipt_date' => '2026-12-10',
                'amount' => 1500,
            ]);
        $petcRes->assertStatus(201);
        $petcTicketId = $petcRes->json('data.id');

        // STC Manager must not see PETC Manager's tickets
        $this->actingAs($this->stcManager, 'sanctum')
            ->getJson('/api/v1/tickets')
            ->assertStatus(200)
            ->assertJsonCount(0, 'data');

        // Closing a pending ticket directly must fail (422)
        $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/tickets/{$petcTicketId}/close")
            ->assertStatus(422);

        // Approve & close
        $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/tickets/{$petcTicketId}/approve", ['close_ticket' => true])
            ->assertStatus(200);

        // Re-approving a closed ticket must fail (422)
        $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/tickets/{$petcTicketId}/approve")
            ->assertStatus(422);

        // STC Manager cannot acknowledge PETC Manager's ticket (403)
        $this->actingAs($this->stcManager, 'sanctum')
            ->postJson("/api/v1/tickets/{$petcTicketId}/acknowledge")
            ->assertStatus(403);

        // Manager with branch = All cannot open a branch-scoped ticket (422)
        $allBranchManager = User::create([
            'name' => 'All Branch Manager',
            'email' => 'all.manager@km100.ph',
            'password' => Hash::make('Manager123!'),
            'role' => 'employee',
            'position' => 'Manager',
            'branch' => 'All',
            'department' => 'All',
            'is_active' => true,
        ]);

        $this->actingAs($allBranchManager, 'sanctum')
            ->postJson('/api/v1/tickets', [
                'ticket_type' => 'income',
                'title' => 'Unscoped Ticket',
                'receipt_date' => '2026-12-10',
                'amount' => 100,
            ])
            ->assertStatus(422);

        // Manager can also submit consumables, vouchers, and insurance tickets
        foreach ([
            ['type' => 'consumables', 'table' => 'petc_consumables_receipts'],
            ['type' => 'vouchers', 'table' => 'petc_voucher_receipts'],
            ['type' => 'insurance', 'table' => 'petc_insurance_receipts'],
        ] as $extra) {
            $res = $this->actingAs($this->petcManager, 'sanctum')
                ->postJson('/api/v1/tickets', [
                    'ticket_type' => $extra['type'],
                    'title' => "PETC {$extra['type']} ticket",
                    'receipt_date' => '2026-12-10',
                    'amount' => 250,
                ]);
            $res->assertStatus(201)->assertJsonPath('data.target_table', $extra['table']);
        }
    }
}
