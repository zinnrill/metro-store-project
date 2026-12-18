<?php

namespace App\Http\Requests;

use App\Models\Category;
use App\Services\ListingCondition;
use App\Support\Media;
use Illuminate\Validation\Rule;

class StoreListingRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'type' => ['required', Rule::in([Category::TYPE_GOODS, Category::TYPE_SERVICE])],
            'category' => ['required_without:category_id', 'nullable', 'string', 'max:100'],
            'category_id' => ['required_without:category', 'nullable', 'integer', 'min:1'],
            'condition' => ['required_if:type,goods', 'nullable', Rule::in(ListingCondition::INPUTS), 'prohibited_if:type,service'],
            'price' => ['required', 'integer', 'min:0', 'max:9999999999999'],
            'description' => ['required', 'string', 'max:5000'],
            'service_terms' => ['nullable', 'string', 'max:5000', 'prohibited_if:type,goods'],
            'photo' => ['required_if:type,goods', 'nullable', ...Media::IMAGE_RULES],
        ];
    }
}
