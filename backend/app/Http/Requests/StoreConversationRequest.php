<?php

namespace App\Http\Requests;

class StoreConversationRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['listing_id' => 'nullable|integer|min:1|required_without:need_request_id|prohibits:need_request_id', 'need_request_id' => 'nullable|integer|min:1|required_without:listing_id|prohibits:listing_id'];
    }
}
