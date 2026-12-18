<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    public const TYPE_TEXT = 'text';
    public const TYPE_OFFER = 'offer';
    public const TYPE_COD = 'cod';
    public const TYPE_SYSTEM = 'system';

    /** Semua kolom ini diisi server, bukan dari body request mentah. */
    protected $fillable = ['sender_id', 'message_type', 'body', 'attachment_path', 'offer_id', 'cod_proposal_id'];

    protected $hidden = ['attachment_path'];

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    /** Kosong (null) untuk pesan bertipe system. */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    public function codProposal(): BelongsTo
    {
        return $this->belongsTo(CodProposal::class);
    }
}
