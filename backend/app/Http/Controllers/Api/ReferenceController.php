<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IndexCategoryRequest;
use App\Models\Category;
use App\Models\Faculty;
use App\Models\Organization;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

/**
 * Data referensi (Kontrak API Final 3.2). Sekaligus contoh pola controller tipis:
 * route -> controller (ambil data, bentuk keluaran) -> ApiResponse.
 */
class ReferenceController extends Controller
{
    public function faculties(): JsonResponse
    {
        $data = Faculty::query()
            ->with(['programs' => fn ($query) => $query->orderBy('name')])
            ->orderBy('name')
            ->get()
            ->map(fn (Faculty $faculty) => [
                'id' => $faculty->id,
                'name' => $faculty->name,
                'programs' => $faculty->programs
                    ->map(fn ($program) => ['id' => $program->id, 'name' => $program->name])
                    ->values(),
            ])
            ->values();

        return ApiResponse::success($data);
    }

    public function organizations(): JsonResponse
    {
        $data = Organization::query()
            ->orderBy('name')
            ->get()
            ->map(fn (Organization $organization) => [
                'id' => $organization->id,
                'name' => $organization->name,
                'description' => $organization->description,
            ])
            ->values();

        return ApiResponse::success($data);
    }

    public function categories(IndexCategoryRequest $request): JsonResponse
    {
        $data = Category::query()
            ->when($request->filled('type'), fn ($query) => $query->where('type', $request->query('type')))
            ->orderBy('type')
            ->orderBy('id')
            ->get()
            ->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'type' => $category->type,
            ])
            ->values();

        return ApiResponse::success($data);
    }
}
