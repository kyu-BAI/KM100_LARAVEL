<?php

namespace App\Http\Requests\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreReceiptRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('year') && $this->input('year') !== null) {
            $this->merge(['year' => (string) $this->input('year')]);
        }
        if (!$this->has('amount') || $this->input('amount') === null) {
            $this->merge(['amount' => 0.00]);
        }
    }

    public function rules(): array
    {
        return [
            'id' => ['nullable', 'string', 'max:50'],
            'table' => [
                'required',
                'string',
                'in:petc_sales_receipts,petc_income_receipts,petc_expense_receipts,petc_consumables_receipts,petc_voucher_receipts,petc_insurance_receipts,knoah_mari_sales_receipts,knoah_mari_income_receipts,knoah_mari_expense_receipts,knoah_mari_consumables_receipts,knoah_mari_voucher_receipts,knoah_mari_insurance_receipts,red_goose_sales_receipts,red_goose_income_receipts,red_goose_expense_receipts,red_goose_consumables_receipts,red_goose_voucher_receipts,red_goose_insurance_receipts,stc_sales_receipts,stc_income_receipts,stc_expense_receipts,stc_consumables_receipts,stc_voucher_receipts,stc_insurance_receipts,income_receipts,consumables_receipts,voucher_receipts,inventory_items',
            ],
            'file_name' => ['required', 'string', 'max:255'],
            'title' => ['nullable', 'string', 'max:255'],
            'establishment' => ['nullable', 'string', 'max:255'],
            'receipt_date' => ['nullable', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'category' => ['nullable', 'string', 'max:100'],
            'category_id' => ['nullable', 'string', 'max:100'],
            'sub_category' => ['nullable', 'string', 'max:100'],
            'sub_category_id' => ['nullable', 'string', 'max:100'],
            'entity' => ['nullable', 'string', 'max:100'],
            'year' => ['nullable', 'string', 'max:10'],
            'month' => ['nullable', 'string', 'max:20'],
            'amount' => ['required', 'numeric', 'min:0'],
            'currency' => ['nullable', 'string', 'max:10'],
            'quantity' => ['nullable', 'numeric', 'min:0'],
            'unit' => ['nullable', 'string', 'max:50'],
            'status' => ['nullable', 'string', 'max:50'],
            'file_format' => ['nullable', 'string', 'max:20'],
            'file_size' => ['nullable', 'string', 'max:50'],
            'file_path' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'tags' => ['nullable', 'array'],
            'preview_data' => ['nullable', 'array'],
            'scanned_at' => ['nullable', 'date'],
        ];
    }
}
