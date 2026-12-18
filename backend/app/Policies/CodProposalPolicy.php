<?php

namespace App\Policies;

use App\Models\CodProposal;
use App\Models\User;

class CodProposalPolicy
{
    // Keanggotaan diperiksa terlebih dahulu oleh service; nonpeserta tetap mendapat 404.
    public function respond(User $user, CodProposal $item): bool
    {
        return (int) $item->proposer_id !== (int) $user->id
            && $item->conversation->participants()->where('users.id', $user->id)->exists();
    }
}
