<?php

namespace App\Http\Requests;

class StoreOfferRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['price' => 'required|integer|min:1|max:9999999999999', 'message' => 'nullable|string|max:500'];
    }
}
