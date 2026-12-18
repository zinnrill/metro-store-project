<?php

namespace App\Http\Requests;

use App\Support\Media;
use Illuminate\Validation\Rule;

class RegisterRequest extends ApiFormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => strtolower(trim($this->input('email')))]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'nim' => ['required', 'string', 'max:30', Rule::unique('student_profiles', 'nim')],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8', 'max:72', function ($attribute, $value, $fail) {
                if (is_string($value) && strlen($value) > 72) {
                    $fail('Password maksimal 72 byte.');
                }
            }],
            'faculty' => ['required', 'string', 'max:150'],
            'program' => ['required', 'string', 'max:150'],
            'organizations' => ['sometimes', 'array', 'max:50'],
            'organizations.*' => ['required', 'string', 'max:150', 'distinct', Rule::exists('organizations', 'name')],
            'experiences' => ['sometimes', 'array', 'max:50'],
            'experiences.*' => ['required', 'string', 'max:500'],
            'note' => ['nullable', 'string', 'max:5000'],
            'terms_accepted_at' => ['required', 'date'],
            'ktm_photo' => ['required', ...Media::IMAGE_RULES],
        ];
    }
}
