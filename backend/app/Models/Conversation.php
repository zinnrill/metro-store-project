<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Conversation extends Model
{
    public const CONTEXT_LISTING = 'listing';
    public const CONTEXT_NEED = 'need_request';

    /** listing_id, need_request_id, conversation_key, dan agreed_price diisi server. */
    protected $fillable = ['listing_id', 'need_request_id', 'conversation_key', 'agreed_price'];

    protected function casts(): array
    {
        return [
            'agreed_price' => 'decimal:2',
            // Atribut hasil select dari scopeForUser():
            'my_last_read_at' => 'datetime',
            'unread_count' => 'integer',
        ];
    }

    /** Kunci kanonik: tidak bergantung pada urutan dua peserta. */
    public static function makeKey(int $userA, int $userB, string $contextType, int $contextId): string
    {
        $ids = [$userA, $userB];
        sort($ids);

        return hash('sha256', implode(':', $ids)."|{$contextType}:{$contextId}");
    }

    public function listing(): BelongsTo
    {
        // withTrashed: riwayat chat tetap terbaca walau iklan dihapus.
        return $this->belongsTo(Listing::class)->withTrashed();
    }

    public function needRequest(): BelongsTo
    {
        return $this->belongsTo(NeedRequest::class)->withTrashed();
    }

    public function participants(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'conversation_participants')
            ->withPivot('last_read_at')
            ->withTimestamps();
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    public function latestMessage(): HasOne
    {
        return $this->hasOne(Message::class)->latestOfMany('id');
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }

    public function codProposals(): HasMany
    {
        return $this->hasMany(CodProposal::class);
    }

    public function contextType(): string
    {
        return $this->listing_id !== null ? self::CONTEXT_LISTING : self::CONTEXT_NEED;
    }

    /** Relasi listing atau needRequest harus sudah di-load. */
    public function context(): Listing|NeedRequest|null
    {
        return $this->listing_id !== null ? $this->listing : $this->needRequest;
    }

    /** Pesan, penawaran, dan proposal COD baru hanya boleh selama konteks masih tersedia (Kontrak API Final bagian 4). */
    public function isOpenForMessages(): bool
    {
        $context = $this->context();

        if ($context === null || $context->trashed()) {
            return false;
        }

        return $this->listing_id !== null ? $context->isAvailable() : $context->isOpen();
    }

    /**
     * Batasi ke percakapan milik $userId + tambah my_last_read_at dan unread_count.
     * Non-peserta otomatis tidak ikut (join), sehingga findOrFail() menghasilkan 404.
     */
    public function scopeForUser(Builder $query, int $userId): Builder
    {
        $unread = Message::query()
            ->selectRaw('count(*)')
            ->whereColumn('messages.conversation_id', 'conversations.id')
            ->where(fn ($q) => $q->whereNull('messages.sender_id')->orWhere('messages.sender_id', '<>', $userId))
            ->whereRaw('(conversation_participants.last_read_at is null or messages.created_at > conversation_participants.last_read_at)');

        return $query
            ->join('conversation_participants', 'conversation_participants.conversation_id', '=', 'conversations.id')
            ->where('conversation_participants.user_id', $userId)
            ->select('conversations.*', 'conversation_participants.last_read_at as my_last_read_at')
            ->selectSub($unread, 'unread_count');
    }
}
