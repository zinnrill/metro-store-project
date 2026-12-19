<?php

namespace App\Http\Requests;

class StoreFavoriteRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['listing_id' => ['required', 'integer', 'min:1']];
    }
}
