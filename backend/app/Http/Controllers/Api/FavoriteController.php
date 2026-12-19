<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IndexFavoriteRequest;
use App\Http\Requests\StoreFavoriteRequest;
use App\Http\Resources\ListingResource;
use App\Models\Listing;
use App\Services\FavoriteService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class FavoriteController extends Controller
{
    public function index(IndexFavoriteRequest $request, FavoriteService $service): JsonResponse
    {
        Gate::authorize('viewAny', Listing::class);
        $page = $service->index($request->user(), $request->validated('per_page', 20));
        return ApiResponse::paginated($page, ListingResource::collection($page->getCollection())->resolve($request));
    }

    public function store(StoreFavoriteRequest $request, FavoriteService $service): JsonResponse
    {
        Gate::authorize('viewAny', Listing::class);
        $id = (int) $request->validated('listing_id');
        $created = $service->store($request->user(), $id);
        $data = ['listing_id' => $id, 'is_favorite' => true];
        return $created ? ApiResponse::created($data) : ApiResponse::success($data);
    }

    public function destroy(Request $request, FavoriteService $service, int $id): Response
    {
        Gate::authorize('viewAny', Listing::class);
        $service->destroy($request->user(), $id);
        return ApiResponse::noContent();
    }
}
