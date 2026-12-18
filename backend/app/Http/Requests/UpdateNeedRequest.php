<?php

namespace App\Http\Requests;

use App\Support\Media;
use Illuminate\Validation\Rule;

class UpdateNeedRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:150'],
            'type' => ['sometimes', 'required', Rule::in(['goods', 'service'])],
            'category' => ['sometimes', 'required', 'string', 'max:100'],
            'category_id' => ['sometimes', 'required', 'integer', 'min:1'],
            'budget' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:9999999999999'],
            'deadline' => ['sometimes', 'required', 'date', 'after:1970-01-01 00:00:00 UTC', 'before:2038-01-19 03:14:08 UTC'],
            'description' => ['sometimes', 'required', 'string', 'max:5000'],
            'service_type' => ['sometimes', 'nullable', 'string', 'max:100'],
            'duration' => ['sometimes', 'nullable', 'string', 'max:100'],
            'needed_at' => ['sometimes', 'nullable', 'date', 'after:1970-01-01 00:00:00 UTC', 'before:2038-01-19 03:14:08 UTC'],
            'photo' => ['sometimes', 'required', ...Media::IMAGE_RULES],
        ];
    }
}
