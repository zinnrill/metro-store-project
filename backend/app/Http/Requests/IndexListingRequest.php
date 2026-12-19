<?php

namespace App\Http\Requests;

use App\Models\Category;
use App\Models\Listing;
use App\Services\ListingCondition;
use Illuminate\Validation\Rule;

class IndexListingRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:150'],
            'type' => ['nullable', Rule::in([Category::TYPE_GOODS, Category::TYPE_SERVICE])],
            'category' => ['nullable', 'string', 'max:100'],
            'condition' => ['nullable', Rule::in(ListingCondition::INPUTS)],
            'min_price' => ['nullable', 'integer', 'min:0', 'max:9999999999999'],
            'max_price' => ['nullable', 'integer', 'min:0', 'max:9999999999999'],
            'sort' => ['nullable', Rule::in(['newest', 'cheapest', 'priciest'])],
            'status' => ['nullable', Rule::in([Listing::STATUS_AVAILABLE, Listing::STATUS_COMPLETED, 'all'])],
            'page' => ['sometimes', 'integer', 'min:1', 'max:1000000'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if (!$validator->errors()->has('min_price') && !$validator->errors()->has('max_price')
                && $this->filled('min_price') && $this->filled('max_price')
                && $this->integer('min_price') > $this->integer('max_price')) {
                $validator->errors()->add('max_price', 'Harga maksimum tidak boleh di bawah harga minimum.');
            }
        });
    }
}
