<?php

namespace App\Http\Requests;

use App\Models\Category;
use App\Services\ListingCondition;
use App\Support\Media;
use Illuminate\Validation\Rule;

class UpdateListingRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:150'],
            'type' => ['sometimes', 'required', Rule::in([Category::TYPE_GOODS, Category::TYPE_SERVICE])],
            'category' => ['sometimes', 'required', 'string', 'max:100'],
            'category_id' => ['sometimes', 'required', 'integer', 'min:1'],
            'condition' => ['sometimes', 'nullable', Rule::in(ListingCondition::INPUTS)],
            'price' => ['sometimes', 'required', 'integer', 'min:0', 'max:9999999999999'],
            'description' => ['sometimes', 'required', 'string', 'max:5000'],
            'service_terms' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'photo' => ['sometimes', 'required', ...Media::IMAGE_RULES],
        ];
    }
}
