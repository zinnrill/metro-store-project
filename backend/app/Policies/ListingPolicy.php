<?php

namespace App\Policies;

use App\Models\Listing;
use App\Models\User;

class ListingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isActive() && $user->deactivated_at === null;
    }

    public function create(User $user): bool
    {
        return $this->viewAny($user) && $user->role === User::ROLE_STUDENT;
    }

    public function update(User $user, Listing $listing): bool
    {
        return $this->create($user) && (int) $user->id === (int) $listing->user_id;
    }

    public function delete(User $user, Listing $listing): bool
    {
        return $this->update($user, $listing);
    }
}
