<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ticket extends Model
{
    use HasUuids;

    protected $table = 'tickets';
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'ticket_number',
        'created_by',
        'reviewed_by',
        'branch',
        'ticket_type',
        'target_table',
        'status',
        'title',
        'payload',
        'manager_notes',
        'admin_notes',
        'stored_receipt_id',
        'confirmation_message',
        'confirmation_read_at',
        'verified_at',
        'closed_at',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'confirmation_read_at' => 'datetime',
            'verified_at' => 'datetime',
            'closed_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
