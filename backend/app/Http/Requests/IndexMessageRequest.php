<?php

namespace App\Http\Requests;

class IndexMessageRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['after_id' => 'sometimes|integer|min:0', 'per_page' => 'sometimes|integer|min:1|max:200'];
    }
}
