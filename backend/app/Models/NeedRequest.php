<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class NeedRequest extends Model
{
    use SoftDeletes;

    public const STATUS_OPEN = 'open';
    public const STATUS_FULFILLED = 'fulfilled';
    public const STATUS_CLOSED = 'closed';

    /** Permintaan dianggap mendesak bila sisa waktu menuju tenggat tiga hari atau kurang (dikonfirmasi frontend). */
    public const URGENT_DAYS = 3;

    /** user_id dan status diisi server, bukan dari body request. */
    protected $fillable = [
        'category_id', 'title', 'description', 'budget', 'deadline',
        'service_type', 'duration', 'needed_at', 'photo_path',
    ];

    protected function casts(): array
    {
        return [
            'budget' => 'decimal:2',
            'deadline' => 'datetime',
            'needed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function conversations(): HasMany
    {
        return $this->hasMany(Conversation::class);
    }

    public function scopeOpen(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_OPEN);
    }

    /** Menambah kolom offer_count: jumlah penawaran di semua percakapan untuk kebutuhan ini. */
    public function scopeWithOfferCount(Builder $query): Builder
    {
        $count = Offer::query()
            ->selectRaw('count(*)')
            ->join('conversations', 'conversations.id', '=', 'offers.conversation_id')
            ->whereColumn('conversations.need_request_id', 'need_requests.id');

        return $query->select('need_requests.*')->selectSub($count, 'offer_count');
    }

    public function isOpen(): bool
    {
        return $this->status === self::STATUS_OPEN;
    }

    public function isUrgent(): bool
    {
        return $this->isOpen()
            && $this->deadline !== null
            && $this->deadline->isFuture()
            && $this->deadline->lte(now()->addDays(self::URGENT_DAYS));
    }
}
