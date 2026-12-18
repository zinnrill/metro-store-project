<?php

namespace App\Support;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\Offer;
use App\Models\CodProposal;
use App\Models\User;

class BackendBPayload
{
    public static function person(?User $user): ?array
    {
        return $user ? ['id' => (int) $user->id, 'name' => $user->name] : null;
    }

    public static function context(Conversation $conversation, bool $summary = false): array
    {
        $context = $conversation->context();
        $listing = $conversation->listing_id !== null;
        $data = ['type' => $conversation->contextType(), 'id' => (int) $context->id, 'title' => $context->title];
        if (!$summary) {
            $data[$listing ? 'price' : 'budget'] = Format::rupiah($listing ? $context->price : $context->budget);
            $data['status'] = $context->status;
        }
        return $data;
    }

    public static function peer(Conversation $conversation, User $user, bool $role = false): ?array
    {
        $peer = $conversation->participants->first(fn ($p) => (int) $p->id !== (int) $user->id);
        $data = self::person($peer);
        if ($data && $role) {
            $owner = (int) $conversation->context()->user_id === (int) $peer->id;
            $data['role'] = $conversation->listing_id !== null
                ? ($owner ? 'seller' : 'buyer') : ($owner ? 'requester' : 'provider');
        }
        return $data;
    }

    public static function conversation(Conversation $conversation, User $user): array
    {
        $last = $conversation->latestMessage;
        return [
            'id' => (int) $conversation->id,
            'context' => self::context($conversation),
            'peer' => self::peer($conversation, $user, true),
            'last_message' => $last ? ['id' => (int) $last->id, 'type' => $last->message_type, 'body' => $last->body, 'created_at' => Format::iso($last->created_at)] : null,
            'unread_count' => (int) $conversation->unread_count,
            'agreed_price' => Format::rupiah($conversation->agreed_price),
            'closed' => !$conversation->isOpenForMessages(),
            'created_at' => Format::iso($conversation->created_at),
            'updated_at' => Format::iso($conversation->updated_at),
        ];
    }

    public static function offer(Offer $offer, bool $nested = false): array
    {
        $data = ['id' => (int) $offer->id, 'price' => Format::rupiah($offer->price), 'message' => $offer->message, 'status' => $offer->status];
        if (!$nested) {
            $data += ['conversation_id' => (int) $offer->conversation_id, 'sender_id' => (int) $offer->sender_id, 'created_at' => Format::iso($offer->created_at)];
        }
        return $data;
    }

    public static function cod(CodProposal $proposal): array
    {
        return [
            'id' => (int) $proposal->id, 'conversation_id' => (int) $proposal->conversation_id,
            'proposer_id' => (int) $proposal->proposer_id, 'place' => $proposal->place,
            'scheduled_at' => Format::iso($proposal->scheduled_at), 'note' => $proposal->note,
            'status' => $proposal->status, 'created_at' => Format::iso($proposal->created_at),
        ];
    }

    public static function message(Message $message): array
    {
        return [
            'id' => (int) $message->id, 'conversation_id' => (int) $message->conversation_id,
            'type' => $message->message_type, 'body' => $message->body,
            'sender' => self::person($message->sender), 'offer' => $message->offer ? self::offer($message->offer, true) : null,
            'cod' => $message->codProposal ? self::cod($message->codProposal) : null,
            'created_at' => Format::iso($message->created_at),
        ];
    }
}
