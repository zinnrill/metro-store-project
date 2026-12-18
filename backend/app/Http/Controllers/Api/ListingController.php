<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IndexListingRequest;
use App\Http\Requests\StoreListingRequest;
use App\Http\Requests\UpdateListingRequest;
use App\Http\Resources\ListingResource;
use App\Models\Listing;
use App\Services\ListingService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ListingController extends Controller
{
    public function index(IndexListingRequest $request, ListingService $service): JsonResponse
    {
        Gate::authorize('viewAny', Listing::class);
        $page = $service->index($request->user(), $request->validated());
        return ApiResponse::paginated($page, ListingResource::collection($page->getCollection())->resolve($request));
    }

    public function mine(IndexListingRequest $request, ListingService $service): JsonResponse
    {
        Gate::authorize('viewAny', Listing::class);
        $page = $service->index($request->user(), $request->validated(), true);
        return ApiResponse::paginated($page, ListingResource::collection($page->getCollection())->resolve($request));
    }

    public function show(Request $request, ListingService $service, int $id): JsonResponse
    {
        Gate::authorize('viewAny', Listing::class);
        $listing = $service->show($request->user(), $id);
        return ApiResponse::success((new ListingResource($listing))->resolve($request));
    }

    public function store(StoreListingRequest $request, ListingService $service): JsonResponse
    {
        Gate::authorize('create', Listing::class);
        $listing = $service->store($request->user(), $request->validated());
        return ApiResponse::created((new ListingResource($listing))->resolve($request));
    }

    public function update(UpdateListingRequest $request, ListingService $service, int $id): JsonResponse
    {
        Gate::authorize('viewAny', Listing::class);
        $listing = $service->update($request->user(), $id, $request->validated());
        return ApiResponse::success((new ListingResource($listing))->resolve($request));
    }

    public function destroy(Request $request, ListingService $service, int $id): Response
    {
        Gate::authorize('viewAny', Listing::class);
        $service->destroy($request->user(), $id);
        return ApiResponse::noContent();
    }
}
