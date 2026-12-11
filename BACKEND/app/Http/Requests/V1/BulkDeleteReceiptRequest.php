<?php

namespace App\Http\Requests\V1;

use App\Services\ReceiptService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BulkDeleteReceiptRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'table' => [
                'required',
                'string',
                Rule::in(ReceiptService::ALL_TABLES),
            ],
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'string'],
        ];
    }
}
