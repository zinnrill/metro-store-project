<?php

namespace App\Policies;

use App\Models\NeedRequest;
use App\Models\User;

class NeedRequestPolicy
{
    public function create(User $user): bool
    {
        return $user->role === User::ROLE_STUDENT && $user->isActive() && $user->deactivated_at === null;
    }

    public function update(User $user, NeedRequest $need): bool
    {
        return $this->create($user) && (int) $user->id === (int) $need->user_id;
    }

    public function delete(User $user, NeedRequest $need): bool
    {
        return $this->update($user, $need);
    }
}
