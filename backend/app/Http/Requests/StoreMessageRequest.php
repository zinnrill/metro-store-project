<?php

namespace App\Http\Requests;

class StoreMessageRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['body' => 'required|string|min:1|max:2000'];
    }
}
