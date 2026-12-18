<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IndexNeedRequest;
use App\Http\Requests\StoreNeedRequest;
use App\Http\Requests\UpdateNeedRequest;
use App\Http\Resources\NeedRequestResource;
use App\Services\NeedRequestService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class NeedRequestController extends Controller
{
    public function index(IndexNeedRequest $request, NeedRequestService $service)
    {
        $page = $service->index($request->user(), $request->validated());
        return ApiResponse::paginated($page, NeedRequestResource::collection($page->getCollection())->resolve($request));
    }

    public function mine(IndexNeedRequest $request, NeedRequestService $service)
    {
        $page = $service->index($request->user(), $request->validated(), true);
        return ApiResponse::paginated($page, NeedRequestResource::collection($page->getCollection())->resolve($request));
    }

    public function show(Request $request, NeedRequestService $service, int $id)
    {
        return ApiResponse::success((new NeedRequestResource($service->show($request->user(), $id)))->resolve($request));
    }

    public function store(StoreNeedRequest $request, NeedRequestService $service)
    {
        return ApiResponse::created((new NeedRequestResource($service->save($request->user(), $request->validated())))->resolve($request));
    }

    public function update(UpdateNeedRequest $request, NeedRequestService $service, int $id)
    {
        return ApiResponse::success((new NeedRequestResource($service->save($request->user(), $request->validated(), $id)))->resolve($request));
    }

    public function destroy(Request $request, NeedRequestService $service, int $id)
    {
        $service->destroy($request->user(), $id);
        return ApiResponse::noContent();
    }
}
