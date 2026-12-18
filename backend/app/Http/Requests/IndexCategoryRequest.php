<?php

namespace App\Http\Requests;

use App\Models\Category;
use Illuminate\Validation\Rule;

class IndexCategoryRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'type' => ['sometimes', Rule::in([Category::TYPE_GOODS, Category::TYPE_SERVICE])],
        ];
    }
}
