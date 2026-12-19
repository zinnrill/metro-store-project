<?php

namespace App\Services;

use App\Models\Listing;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class FavoriteService
{
    public function index(User $user, int $perPage): LengthAwarePaginator
    {
        return $this->visibleListings()
            ->join('favorites', 'favorites.listing_id', '=', 'listings.id')
            ->where('favorites.user_id', $user->id)
            ->select('listings.*')
            ->with(['category', 'images', 'user.studentProfile.studyProgram'])
            ->orderByDesc('favorites.id')
            ->paginate($perPage);
    }

    public function store(User $user, int $listingId): bool
    {
        return DB::transaction(function () use ($user, $listingId) {
            $listing = $this->visibleListings()->lockForUpdate()->findOrFail($listingId);
            if ((int) $listing->user_id === (int) $user->id) {
                throw ValidationException::withMessages(['listing_id' => ['Tidak dapat menyimpan iklan sendiri.']]);
            }
            // Kunci unik dan firstOrCreate menjadikan POST idempotent.
            return $user->favorites()->firstOrCreate(['listing_id' => $listing->id])->wasRecentlyCreated;
        });
    }

    public function destroy(User $user, int $listingId): void
    {
        $user->favorites()->where('listing_id', $listingId)->delete();
    }

    private function visibleListings(): Builder
    {
        return Listing::query()->whereIn('listings.status', [Listing::STATUS_AVAILABLE, Listing::STATUS_COMPLETED])
            ->whereHas('user', fn ($q) => $q->where('status', User::STATUS_ACTIVE)->whereNull('deactivated_at'));
    }
}
