<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class UpdateAccountRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'faculty' => ['required_with:program', 'string', 'max:150'],
            'program' => ['required_with:faculty', 'string', 'max:150'],
            'organizations' => ['sometimes', 'array', 'max:50'],
            'organizations.*' => ['required', 'string', 'max:150', 'distinct', Rule::exists('organizations', 'name')],
            'experiences' => ['sometimes', 'array', 'max:50'],
            'experiences.*' => ['required', 'string', 'max:500'],
            'note' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ];
    }
}
