<?php

namespace App\Policies;

use App\Models\Offer;
use App\Models\User;

class OfferPolicy
{
    // Keanggotaan diperiksa terlebih dahulu oleh service; nonpeserta tetap mendapat 404.
    public function respond(User $user, Offer $item): bool
    {
        return (int) $item->sender_id !== (int) $user->id
            && $item->conversation->participants()->where('users.id', $user->id)->exists();
    }
}
