<?php

namespace App\Http\Requests;

class IndexCodScheduleRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['month' => 'sometimes|required|date_format:Y-m'];
    }
}
