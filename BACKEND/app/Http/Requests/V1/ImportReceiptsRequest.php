<?php

namespace App\Http\Requests\V1;

use Illuminate\Foundation\Http\FormRequest;

class ImportReceiptsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'entity' => ['required', 'string', 'in:PETC,Knoah Mari,Red Goose,STC'],
            'entry_type' => ['required', 'string', 'in:sales,expenses'],
            'skip_duplicates' => ['nullable', 'boolean'],
            'rows' => ['required', 'array', 'min:1', 'max:500'],
            'rows.*.receipt_date' => ['required', 'date_format:Y-m-d'],
            'rows.*.amount' => ['required', 'numeric', 'gt:0'],
            'rows.*.description' => ['nullable', 'string', 'max:500'],
            'rows.*.establishment' => ['nullable', 'string', 'max:255'],
            'rows.*.or_number' => ['nullable', 'string', 'max:100'],
        ];
    }
}
