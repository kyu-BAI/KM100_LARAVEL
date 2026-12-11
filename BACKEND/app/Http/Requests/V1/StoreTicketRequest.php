<?php

namespace App\Http\Requests\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->isManager();
    }

    public function rules(): array
    {
        return [
            'ticket_type' => ['required', 'string', 'in:sales,income,expenses,consumables,vouchers,insurance'],
            'title' => ['required', 'string', 'max:255'],
            'establishment' => ['nullable', 'string', 'max:255'],
            'receipt_date' => ['required', 'string', 'max:50'],
            'amount' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string'],
            'manager_notes' => ['nullable', 'string'],
            'file_name' => ['nullable', 'string', 'max:255'],
            'file_path' => ['nullable', 'string'],
            'currency' => ['nullable', 'string', 'max:10'],
            'quantity' => ['nullable', 'numeric', 'min:0'],
            'unit' => ['nullable', 'string', 'max:50'],
            'preview_data' => ['nullable', 'array'],
        ];
    }
}
