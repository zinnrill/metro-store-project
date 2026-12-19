<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\Category;
use App\Models\Listing;
use App\Models\User;
use App\Support\Media;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Throwable;

class ListingService
{
    public function index(User $user, array $filters, bool $mine = false): LengthAwarePaginator
    {
        $query = Listing::query()->with($this->relations());
        if ($mine) {
            $query->where('user_id', $user->id);
        } else {
            $query->whereHas('user', fn ($q) => $q
                ->where('status', User::STATUS_ACTIVE)->whereNull('deactivated_at'));
        }

        $status = $filters['status'] ?? ($mine ? 'all' : Listing::STATUS_AVAILABLE);
        if ($status !== 'all') {
            $query->where('status', $status);
        } else {
            $query->whereIn('status', [Listing::STATUS_AVAILABLE, Listing::STATUS_COMPLETED]);
        }

        if (isset($filters['search']) && $filters['search'] !== '') {
            $pattern = '%'.strtr($filters['search'], ['!' => '!!', '%' => '!%', '_' => '!_', '\\' => '!\\']).'%';
            $query->where(fn ($q) => $q
                ->whereRaw("title LIKE ? ESCAPE '!'", [$pattern])
                ->orWhereRaw("description LIKE ? ESCAPE '!'", [$pattern]));
        }
        if (isset($filters['type']) || isset($filters['category'])) {
            $query->whereHas('category', function ($q) use ($filters) {
                if (isset($filters['type'])) {
                    $q->where('type', $filters['type']);
                }
                if (isset($filters['category'])) {
                    $q->where('name', $filters['category']);
                }
            });
        }
        if (isset($filters['condition'])) {
            $query->whereIn('condition', ListingCondition::matchingStoredValues($filters['condition']));
        }
        foreach (['min_price' => '>=', 'max_price' => '<='] as $key => $operator) {
            if (isset($filters[$key])) {
                $query->where('price', $operator, $filters[$key]);
            }
        }
        match ($filters['sort'] ?? 'newest') {
            'cheapest' => $query->orderBy('price'),
            'priciest' => $query->orderByDesc('price'),
            default => $query->orderByDesc('created_at'),
        };

        return $query->orderByDesc('id')->paginate($filters['per_page'] ?? 20);
    }

    public function show(User $user, int $id): Listing
    {
        return $this->visible($user, includeCompleted: true)->with($this->relations())->findOrFail($id);
    }

    public function store(User $user, array $data): Listing
    {
        $category = $this->category($data['type'], $data['category'] ?? null, $data['category_id'] ?? null);
        $path = null;

        try {
            return DB::transaction(function () use ($user, $data, $category, &$path) {
                $listing = new Listing(Arr::only($data, ['title', 'description', 'price', 'condition', 'service_terms']));
                $listing->user_id = $user->id;
                $listing->category_id = $category->id;
                $listing->status = Listing::STATUS_AVAILABLE;
                $listing->condition = ListingCondition::normalize($listing->condition);
                $listing->save();
                if (isset($data['photo'])) {
                    $path = Media::storePublic($data['photo'], 'listings');
                    $listing->images()->create(['image_path' => $path, 'sort_order' => 0]);
                }

                return $listing->load($this->relations());
            });
        } catch (Throwable $e) {
            if ($path !== null) {
                Media::delete($path);
            }
            throw $e;
        }
    }

    public function update(User $user, int $id, array $data): Listing
    {
        $path = null;
        $oldPath = null;

        try {
            $result = DB::transaction(function () use ($user, $id, $data, &$path, &$oldPath) {
                $listing = $this->visible($user)->lockForUpdate()->findOrFail($id);
                Gate::authorize('update', $listing);
                $this->ensureAvailable($listing);
                $current = $listing->category;
                $type = $data['type'] ?? $current->type;
                $name = $data['category'] ?? null;
                $categoryId = $data['category_id'] ?? null;
                if ($name === null && $categoryId === null) {
                    $name = $current->name;
                }
                $category = $this->category($type, $name, $categoryId);
                $listing->category_id = $category->id;
                $listing->fill(Arr::only($data, ['title', 'description', 'price', 'condition', 'service_terms']));

                if ($type === Category::TYPE_GOODS) {
                    if (isset($data['service_terms']) && $data['service_terms'] !== '') {
                        throw ValidationException::withMessages(['service_terms' => ['Ketentuan jasa hanya berlaku untuk jasa.']]);
                    }
                    $listing->service_terms = null;
                    $listing->condition = ListingCondition::normalize($listing->condition);
                    if ($listing->condition === null) {
                        throw ValidationException::withMessages(['condition' => ['Kondisi barang wajib diisi.']]);
                    }
                    // Iklan demo lama dapat tidak memiliki foto. Foto diwajibkan saat jasa diubah menjadi barang.
                    if ($current->type !== $type && !isset($data['photo']) && !$listing->images()->exists()) {
                        throw ValidationException::withMessages(['photo' => ['Foto barang wajib diisi.']]);
                    }
                } else {
                    if (isset($data['condition'])) {
                        throw ValidationException::withMessages(['condition' => ['Kondisi hanya berlaku untuk barang.']]);
                    }
                    $listing->condition = null;
                }

                $listing->save();
                if (isset($data['photo'])) {
                    $path = Media::storePublic($data['photo'], 'listings');
                    $image = $listing->images()->first();
                    if ($image) {
                        $oldPath = $image->image_path;
                        $image->update(['image_path' => $path]);
                    } else {
                        $listing->images()->create(['image_path' => $path, 'sort_order' => 0]);
                    }
                }

                return $listing->load($this->relations());
            });
        } catch (Throwable $e) {
            if ($path !== null) {
                Media::delete($path);
            }
            throw $e;
        }

        // Hapus foto lama hanya setelah data baru berhasil disimpan.
        if ($oldPath !== null && $oldPath !== $path) {
            try {
                Media::delete($oldPath);
            } catch (Throwable $e) {
                report($e);
            }
        }

        return $result;
    }

    public function destroy(User $user, int $id): void
    {
        DB::transaction(function () use ($user, $id) {
            $listing = $this->visible($user)->lockForUpdate()->findOrFail($id);
            Gate::authorize('delete', $listing);
            // Soft delete: hubungan percakapan dan foto tetap utuh.
            $listing->delete();
        });
    }

    private function category(string $type, ?string $name, ?int $id): Category
    {
        $query = Category::query()->where('type', $type);
        if ($name !== null) {
            $query->where('name', $name);
        }
        if ($id !== null) {
            $query->whereKey($id);
        }
        $category = ($name !== null || $id !== null) ? $query->first() : null;
        if (!$category) {
            $field = $id !== null ? 'category_id' : 'category';
            throw ValidationException::withMessages([$field => ['Kategori tidak sesuai dengan tipe iklan atau kategori yang dikirim.']]);
        }

        return $category;
    }

    private function visible(User $user, bool $includeCompleted = false): Builder
    {
        return Listing::query()->where(function ($query) use ($user, $includeCompleted) {
            $query->where('user_id', $user->id)->orWhere(fn ($q) => $q
                ->whereIn('status', $includeCompleted
                    ? [Listing::STATUS_AVAILABLE, Listing::STATUS_COMPLETED]
                    : [Listing::STATUS_AVAILABLE])
                ->whereHas('user', fn ($owner) => $owner
                    ->where('status', User::STATUS_ACTIVE)->whereNull('deactivated_at')));
        });
    }

    private function ensureAvailable(Listing $listing): void
    {
        if (!$listing->isAvailable()) {
            throw new ApiException('Iklan sudah tidak tersedia.', 409);
        }
    }

    private function relations(): array
    {
        return ['category', 'images', 'user.studentProfile.studyProgram'];
    }
}
