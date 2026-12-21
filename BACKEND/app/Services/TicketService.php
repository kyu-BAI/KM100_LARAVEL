<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class TicketService
{
    protected ReceiptService $receiptService;

    public function __construct(ReceiptService $receiptService)
    {
        $this->receiptService = $receiptService;
    }

    public function normalizeBranch(?string $branch): ?string
    {
        $raw = strtolower(trim((string) $branch));
        if ($raw === '' || $raw === 'all') {
            return null;
        }
        if (str_contains($raw, 'knoah')) {
            return 'Knoah Mari';
        }
        if (str_contains($raw, 'red')) {
            return 'Red Goose';
        }
        if (str_contains($raw, 'stc')) {
            return 'STC';
        }
        if (str_contains($raw, 'petc')) {
            return 'PETC';
        }
        return null;
    }

    public function resolveTargetTable(string $branch, string $ticketType): string
    {
        $prefix = match ($branch) {
            'PETC' => 'petc',
            'Knoah Mari' => 'knoah_mari',
            'Red Goose' => 'red_goose',
            'STC' => 'stc',
            default => throw ValidationException::withMessages(['branch' => ['Unsupported establishment branch.']]),
        };

        return match ($ticketType) {
            'sales' => "{$prefix}_sales_receipts",
            'income' => "{$prefix}_income_receipts",
            'expenses' => "{$prefix}_expense_receipts",
            'consumables' => "{$prefix}_consumables_receipts",
            'vouchers' => "{$prefix}_voucher_receipts",
            'insurance' => "{$prefix}_insurance_receipts",
            default => throw ValidationException::withMessages(['ticket_type' => ['Unsupported ticket type.']]),
        };
    }

    public function listTickets(User $user, array $filters = []): Collection
    {
        if (!$user->isAdmin() && !$user->isManager()) {
            throw new AccessDeniedHttpException('Only branch managers and administrators can access tickets.');
        }

        $query = Ticket::with(['creator:id,name,email,branch,position', 'reviewer:id,name,email'])
            ->orderBy('created_at', 'desc');

        if ($user->isManager()) {
            $query->where('created_by', $user->id);
        } elseif (!empty($filters['branch'])) {
            $branch = $this->normalizeBranch($filters['branch']);
            if ($branch) {
                $query->where('branch', $branch);
            }
        }

        if (!empty($filters['status'])) {
            $query->where('status', strtolower(trim((string) $filters['status'])));
        }

        if (!empty($filters['ticket_type'])) {
            $query->where('ticket_type', strtolower(trim((string) $filters['ticket_type'])));
        }

        return $query->get();
    }

    public function createTicket(User $user, array $data): Ticket
    {
        if (!$user->isManager()) {
            throw new AccessDeniedHttpException('Only branch managers can open tickets.');
        }

        $branch = $this->normalizeBranch($user->branch ?: $user->department);
        if (!$branch) {
            throw ValidationException::withMessages([
                'branch' => ['Your manager account must be assigned to a specific establishment branch.'],
            ]);
        }

        $ticketType = strtolower(trim((string) $data['ticket_type']));
        $targetTable = $this->resolveTargetTable($branch, $ticketType);

        $receiptDate = $data['receipt_date'] ?? now()->toDateString();
        $parsedDate = strtotime($receiptDate) ?: time();
        $year = $data['year'] ?? date('Y', $parsedDate);
        $month = strtoupper($data['month'] ?? date('M', $parsedDate));

        $category = match ($ticketType) {
            'sales' => 'Sales',
            'income' => 'Income',
            'expenses' => 'Expenses',
            'consumables' => 'Consumables',
            'vouchers' => 'Vouchers',
            'insurance' => $branch === 'PETC' ? 'PETC Insurance' : 'Insurance',
        };
        $categoryId = $ticketType === 'insurance' && $branch === 'PETC' ? 'petc-insurance' : $ticketType;

        $branchSlug = Str::slug($branch);
        $subCategory = $ticketType === 'consumables'
            ? ($branch === 'PETC' ? 'Office supplies' : 'Store Consumables')
            : "{$branch} {$category} {$year}";
        $subCategoryId = "{$branchSlug}-{$ticketType}-{$year}";
        $prefix = strtoupper(substr($ticketType, 0, 3));
        $title = trim((string) ($data['title'] ?? "{$branch} {$category} ({$receiptDate})"));
        $fileName = trim((string) ($data['file_name'] ?? "{$prefix}_{$branchSlug}_{$receiptDate}_" . strtoupper(Str::random(4)) . ".ticket"));

        $payload = [
            'file_name' => $fileName,
            'title' => $title,
            'establishment' => trim((string) ($data['establishment'] ?? $branch)),
            'receipt_date' => $receiptDate,
            'description' => $data['description'] ?? null,
            'category' => $category,
            'category_id' => $categoryId,
            'sub_category' => $subCategory,
            'sub_category_id' => $subCategoryId,
            'entity' => $branch,
            'year' => (string) $year,
            'month' => $month,
            'amount' => (float) ($data['amount'] ?? 0),
            'currency' => $data['currency'] ?? 'PHP',
            'quantity' => (float) ($data['quantity'] ?? 1),
            'unit' => $data['unit'] ?? ($ticketType === 'expenses' ? 'receipt' : 'day'),
            'status' => 'Active',
            'file_format' => $data['file_format'] ?? 'TICKET',
            'file_size' => $data['file_size'] ?? '1 KB',
            'file_path' => $data['file_path'] ?? null,
            'notes' => $data['manager_notes'] ?? $data['description'] ?? null,
            'tags' => [$category, $branch, 'Ticket-Verified'],
            'preview_data' => $data['preview_data'] ?? [
                'source' => 'manager_ticket',
                'receipt_date' => $receiptDate,
            ],
        ];

        $ticketNumber = 'TKT-' . date('Ymd') . '-' . strtoupper(Str::random(5));

        $ticket = Ticket::create([
            'ticket_number' => $ticketNumber,
            'created_by' => $user->id,
            'branch' => $branch,
            'ticket_type' => $ticketType,
            'target_table' => $targetTable,
            'status' => 'pending',
            'title' => $title,
            'payload' => $payload,
            'manager_notes' => $data['manager_notes'] ?? null,
        ]);

        return $ticket->load(['creator:id,name,email,branch,position', 'reviewer:id,name,email']);
    }

    public function findTicket(string $id): Ticket
    {
        $ticket = Ticket::with(['creator:id,name,email,branch,position', 'reviewer:id,name,email'])->find($id);
        if (!$ticket) {
            throw new NotFoundHttpException("Ticket [{$id}] not found.");
        }
        return $ticket;
    }

    protected function lockTicketForUpdate(string $id): Ticket
    {
        $ticket = Ticket::with(['creator:id,name,email,branch,position', 'reviewer:id,name,email'])
            ->where('id', $id)
            ->lockForUpdate()
            ->first();

        if (!$ticket) {
            throw new NotFoundHttpException("Ticket [{$id}] not found.");
        }

        return $ticket;
    }

    public function approveTicket(User $admin, string $id, ?string $adminNotes = null, bool $closeTicket = false): Ticket
    {
        if (!$admin->isAdmin()) {
            throw new AccessDeniedHttpException('Only administrators can verify and approve tickets.');
        }

        $ticket = DB::transaction(function () use ($admin, $id, $adminNotes, $closeTicket) {
            $ticket = $this->lockTicketForUpdate($id);
            if ($ticket->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => ["Only pending tickets can be approved (current status: {$ticket->status})."],
                ]);
            }

            $receiptData = array_merge($ticket->payload ?? [], [
                'table' => $ticket->target_table,
                'entity' => $ticket->branch,
            ]);

            $receipt = $this->receiptService->createReceipt($admin, $receiptData);

            $updates = [
                'status' => $closeTicket ? 'closed' : 'approved',
                'reviewed_by' => $admin->id,
                'verified_at' => now(),
                'stored_receipt_id' => $receipt->id,
                'admin_notes' => $adminNotes,
            ];

            if ($closeTicket) {
                $updates['closed_at'] = now();
                $updates['confirmation_message'] = $this->buildDefaultConfirmationMessage($ticket, true, $adminNotes);
            }

            $ticket->update($updates);

            return $ticket;
        });

        // Bump the receipt cache version only after the outer transaction commits.
        // createReceipt() invalidates inside this transaction, so a dashboard poll
        // that lands before the commit could re-cache the pre-approval rows.
        $this->receiptService->invalidateReceiptCache();

        return $ticket->fresh(['creator:id,name,email,branch,position', 'reviewer:id,name,email']);
    }

    public function rejectTicket(User $admin, string $id, ?string $adminNotes = null, bool $closeTicket = false): Ticket
    {
        if (!$admin->isAdmin()) {
            throw new AccessDeniedHttpException('Only administrators can reject tickets.');
        }

        return DB::transaction(function () use ($admin, $id, $adminNotes, $closeTicket) {
            $ticket = $this->lockTicketForUpdate($id);
            if ($ticket->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => ["Only pending tickets can be rejected (current status: {$ticket->status})."],
                ]);
            }

            $updates = [
                'status' => $closeTicket ? 'closed' : 'rejected',
                'reviewed_by' => $admin->id,
                'verified_at' => now(),
                'admin_notes' => $adminNotes,
            ];

            if ($closeTicket) {
                $updates['closed_at'] = now();
                $updates['confirmation_message'] = $this->buildDefaultConfirmationMessage($ticket, false, $adminNotes);
            }

            $ticket->update($updates);

            return $ticket->fresh(['creator:id,name,email,branch,position', 'reviewer:id,name,email']);
        });
    }

    public function closeTicket(User $admin, string $id, ?string $confirmationMessage = null): Ticket
    {
        if (!$admin->isAdmin()) {
            throw new AccessDeniedHttpException('Only administrators can close tickets.');
        }

        return DB::transaction(function () use ($admin, $id, $confirmationMessage) {
            $ticket = $this->lockTicketForUpdate($id);
            if ($ticket->status === 'closed') {
                throw ValidationException::withMessages([
                    'status' => ['This ticket is already closed.'],
                ]);
            }
            if ($ticket->status === 'pending') {
                throw ValidationException::withMessages([
                    'status' => ['Please approve or reject a pending ticket before closing it.'],
                ]);
            }

            $wasApproved = $ticket->status === 'approved' && !empty($ticket->stored_receipt_id);
            $message = trim((string) $confirmationMessage);
            if ($message === '') {
                $message = $this->buildDefaultConfirmationMessage($ticket, $wasApproved, $ticket->admin_notes);
            }

            $ticket->update([
                'status' => 'closed',
                'reviewed_by' => $admin->id,
                'closed_at' => now(),
                'confirmation_message' => $message,
            ]);

            return $ticket->fresh(['creator:id,name,email,branch,position', 'reviewer:id,name,email']);
        });
    }

    public function acknowledgeConfirmation(User $user, string $id): Ticket
    {
        $ticket = $this->findTicket($id);
        if ($ticket->created_by !== $user->id) {
            throw new AccessDeniedHttpException('You can only acknowledge confirmations for tickets you opened.');
        }
        if ($ticket->status !== 'closed') {
            throw ValidationException::withMessages([
                'status' => ['Only closed tickets have confirmation messages to acknowledge.'],
            ]);
        }

        if (!$ticket->confirmation_read_at) {
            $ticket->update(['confirmation_read_at' => now()]);
        }

        return $ticket->fresh(['creator:id,name,email,branch,position', 'reviewer:id,name,email']);
    }

    protected function buildDefaultConfirmationMessage(Ticket $ticket, bool $approved, ?string $adminNotes): string
    {
        $typeLabel = ucfirst($ticket->ticket_type);
        $base = $approved
            ? "{$typeLabel} for {$ticket->branch} approved and saved."
            : "{$typeLabel} for {$ticket->branch} declined.";

        if (!empty(trim((string) $adminNotes))) {
            $base .= ' Note: ' . trim((string) $adminNotes);
        }

        return $base;
    }
}
