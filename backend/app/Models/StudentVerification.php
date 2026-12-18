<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentVerification extends Model
{
    protected $fillable = ['ktm_image_path'];

    /** Path foto KTM bersifat privat dan tidak pernah dikirim ke klien. */
    protected $hidden = ['ktm_image_path'];

    protected function casts(): array
    {
        return ['reviewed_at' => 'datetime'];
    }

    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
