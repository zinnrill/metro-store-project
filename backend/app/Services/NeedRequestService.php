<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\Category;
use App\Models\NeedRequest;
use App\Models\User;
use App\Support\Media;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Throwable;

class NeedRequestService
{
    private function query(): Builder
    {
        return NeedRequest::query()->withOfferCount()->with(['category', 'user.studentProfile.studyProgram']);
    }

    private function visible(User $user): Builder
    {
        return NeedRequest::query()->where(fn ($q) => $q->where('user_id', $user->id)->orWhere(
            fn ($q) => $q->open()->whereHas('user', fn ($u) => $u->where('status', 'active')->whereNull('deactivated_at'))
        ));
    }

    public function index(User $user, array $filters, bool $mine = false): LengthAwarePaginator
    {
        $q = $this->query();
        if ($mine) {
            $q->where('user_id', $user->id);
        } else {
            $q->open()->whereHas('user', fn ($u) => $u->where('status', 'active')->whereNull('deactivated_at'));
        }
        if (isset($filters['search']) && $filters['search'] !== '') {
            $pattern = '%'.strtr($filters['search'], ['!' => '!!', '%' => '!%', '_' => '!_', '\\' => '!\\']).'%';
            $q->where(fn ($q) => $q->whereRaw("title LIKE ? ESCAPE '!'", [$pattern])
                ->orWhereRaw("description LIKE ? ESCAPE '!'", [$pattern]));
        }
        if (isset($filters['type'])) {
            $q->whereHas('category', fn ($c) => $c->where('type', $filters['type']));
        }
        return $q->orderByDesc('created_at')->orderByDesc('id')->paginate($filters['per_page'] ?? 20);
    }

    public function show(User $user, int $id): NeedRequest
    {
        return $this->visible($user)->withOfferCount()->with(['category', 'user.studentProfile.studyProgram'])->findOrFail($id);
    }

    public function save(User $user, array $data, ?int $id = null): NeedRequest
    {
        $path = null;
        $oldPath = null;
        try {
            $needId = DB::transaction(function () use ($user, $data, $id, &$path, &$oldPath) {
                if ($id === null) {
                    Gate::authorize('create', NeedRequest::class);
                    $need = new NeedRequest;
                    $need->user_id = $user->id;
                    $need->status = NeedRequest::STATUS_OPEN;
                } else {
                    $need = $this->visible($user)->lockForUpdate()->findOrFail($id);
                    Gate::authorize('update', $need);
                    if (!$need->isOpen()) {
                        throw new ApiException('Kebutuhan sudah tidak terbuka.', 409);
                    }
                }
                $oldCategory = $need->exists ? $need->category : null;
                $type = $data['type'] ?? $oldCategory?->type;
                $name = $data['category'] ?? null;
                $categoryId = $data['category_id'] ?? null;
                if ($name === null && $categoryId === null) {
                    $name = $oldCategory?->name;
                }
                $q = Category::query()->where('type', $type);
                if ($name !== null) {
                    $q->where('name', $name);
                }
                if ($categoryId !== null) {
                    $q->whereKey($categoryId);
                }
                $category = ($name !== null || $categoryId !== null) ? $q->first() : null;
                if (!$category) {
                    throw ValidationException::withMessages([($categoryId !== null ? 'category_id' : 'category') => ['Kategori tidak sesuai dengan tipe.']]);
                }
                $need->category_id = $category->id;
                foreach (['title', 'description', 'budget', 'deadline', 'service_type', 'duration', 'needed_at'] as $field) {
                    if (array_key_exists($field, $data)) {
                        $value = $data[$field];
                        if ($value !== null && in_array($field, ['deadline', 'needed_at'], true)) {
                            $value = Carbon::parse($value, 'UTC')->utc();
                        }
                        $need->{$field} = $value;
                    }
                }
                if ($type === 'service' && !$need->service_type) {
                    throw ValidationException::withMessages(['service_type' => ['Jenis jasa wajib diisi.']]);
                }
                if ($type === 'goods') {
                    foreach (['service_type', 'duration', 'needed_at'] as $field) {
                        if (isset($data[$field])) {
                            throw ValidationException::withMessages([$field => ['Field ini hanya berlaku untuk jasa.']]);
                        }
                        $need->{$field} = null;
                    }
                }
                if (isset($data['photo'])) {
                    $path = Media::storePublic($data['photo'], 'needs');
                    $oldPath = $need->photo_path;
                    $need->photo_path = $path;
                }
                $need->save();
                return $need->id;
            });
        } catch (Throwable $e) {
            if ($path !== null) {
                Media::delete($path);
            }
            throw $e;
        }
        if ($oldPath !== null && $oldPath !== $path) {
            try { Media::delete($oldPath); } catch (Throwable $e) { report($e); }
        }
        return $this->query()->findOrFail($needId);
    }

    public function destroy(User $user, int $id): void
    {
        DB::transaction(function () use ($user, $id) {
            $need = $this->visible($user)->lockForUpdate()->findOrFail($id);
            Gate::authorize('delete', $need);
            $need->delete();
        });
    }
}
