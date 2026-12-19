<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class IndexNotificationRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'page' => 'sometimes|integer|min:1|max:1000000',
            'per_page' => 'sometimes|integer|min:1|max:100',
            'status' => ['sometimes', Rule::in(['all', 'unread', 'read'])],
        ];
    }
}
