<?php

namespace App\Http\Requests;

class StoreCodProposalRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['place' => 'required|string|max:255', 'scheduled_at' => 'required|date|after:now|before:2038-01-19 03:14:08 UTC', 'note' => 'nullable|string|max:500'];
    }
}
