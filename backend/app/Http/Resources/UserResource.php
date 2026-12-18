<?php

namespace App\Http\Resources;

use App\Support\Format;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $this->resource->loadMissing(['studentProfile.studyProgram.faculty', 'organizations']);
        $profile = $this->studentProfile;

        return [
            'id' => (int) $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'nim' => $profile?->nim ?? '',
            'faculty' => $profile?->studyProgram?->faculty?->name ?? '',
            'program' => $profile?->studyProgram?->name ?? '',
            'organizations' => $this->organizations->pluck('name')->values()->all(),
            'experiences' => $profile?->experiences ?? [],
            'note' => $profile?->note ?? '',
            'terms_accepted_at' => Format::iso($profile?->terms_accepted_at),
            'verification_status' => $profile?->verification_status,
            'role' => $this->role,
            'status' => $this->status,
        ];
    }
}
