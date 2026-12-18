<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentProfile extends Model
{
    public const VERIFICATION_PENDING = 'pending';
    public const VERIFICATION_VERIFIED = 'verified';
    public const VERIFICATION_REJECTED = 'rejected';

    /** user_id, verification_status, dan verified_at diisi server, bukan dari body request. */
    protected $fillable = ['study_program_id', 'nim', 'admission_year', 'bio', 'avatar', 'note', 'experiences', 'terms_accepted_at'];

    protected function casts(): array
    {
        return [
            'experiences' => 'array',
            'privacy_settings' => 'array',
            'verified_at' => 'datetime',
            'terms_accepted_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function studyProgram(): BelongsTo
    {
        return $this->belongsTo(StudyProgram::class);
    }

    public function verifications(): HasMany
    {
        return $this->hasMany(StudentVerification::class);
    }
}
