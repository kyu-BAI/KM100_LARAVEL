<?php

namespace App\Http\Requests\V1;

use Illuminate\Foundation\Http\FormRequest;

class DashboardAnalyticsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('category') && is_string($this->input('category'))) {
            $this->merge([
                'category' => strtolower(trim($this->input('category'))),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'year' => ['nullable', 'integer', 'min:1970', 'max:2100'],
            'month' => ['nullable', 'integer', 'min:1', 'max:12'],
            'entity' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'in:sales,income,expenses,consumables,all'],
        ];
    }
}
