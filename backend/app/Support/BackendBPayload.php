<?php

namespace App\Support;

use App\Models\Conversation;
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

}
