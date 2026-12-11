<?php

namespace App\Http\Resources\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ticket_number' => $this->ticket_number,
            'created_by' => $this->created_by,
            'creator_name' => $this->creator?->name,
            'creator_email' => $this->creator?->email,
            'reviewed_by' => $this->reviewed_by,
            'reviewer_name' => $this->reviewer?->name,
            'branch' => $this->branch,
            'ticket_type' => $this->ticket_type,
            'target_table' => $this->target_table,
            'status' => $this->status,
            'title' => $this->title,
            'payload' => $this->payload,
            'manager_notes' => $this->manager_notes,
            'admin_notes' => $this->admin_notes,
            'stored_receipt_id' => $this->stored_receipt_id,
            'confirmation_message' => $this->confirmation_message,
            'confirmation_read_at' => $this->confirmation_read_at?->toISOString(),
            'verified_at' => $this->verified_at?->toISOString(),
            'closed_at' => $this->closed_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
