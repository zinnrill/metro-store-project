<?php

namespace App\Http\Requests;

use App\Support\Media;
use Illuminate\Validation\Rule;

class StoreNeedRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'type' => ['required', Rule::in(['goods', 'service'])],
            'category' => ['required_without:category_id', 'nullable', 'string', 'max:100'],
            'category_id' => ['required_without:category', 'nullable', 'integer', 'min:1'],
            'budget' => ['nullable', 'integer', 'min:0', 'max:9999999999999'],
            'deadline' => ['required', 'date', 'after:1970-01-01 00:00:00 UTC', 'before:2038-01-19 03:14:08 UTC'],
            'description' => ['required', 'string', 'max:5000'],
            'service_type' => ['required_if:type,service', 'nullable', 'string', 'max:100', 'prohibited_if:type,goods'],
            'duration' => ['nullable', 'string', 'max:100', 'prohibited_if:type,goods'],
            'needed_at' => ['nullable', 'date', 'after:1970-01-01 00:00:00 UTC', 'before:2038-01-19 03:14:08 UTC', 'prohibited_if:type,goods'],
            'photo' => ['nullable', ...Media::IMAGE_RULES],
        ];
    }
}
