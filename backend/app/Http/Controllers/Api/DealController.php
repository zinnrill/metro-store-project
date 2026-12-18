<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IndexCodScheduleRequest;
use App\Http\Requests\StoreCodProposalRequest;
use App\Http\Requests\StoreOfferRequest;
use App\Http\Resources\CodProposalResource;
use App\Http\Resources\CodScheduleResource;
use App\Http\Resources\OfferResource;
use App\Services\DealService;
use App\Support\ApiResponse;
use App\Support\Format;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DealController extends Controller
{
    public function offer(StoreOfferRequest $request, DealService $service, int $id): JsonResponse
    {
        $offer = $service->offer($request->user(), $id, $request->validated());
        return ApiResponse::created((new OfferResource($offer))->resolve($request));
    }

    public function accept(Request $request, DealService $service, int $id): JsonResponse
    {
        $offer = $service->decideOffer($request->user(), $id, true);
        return ApiResponse::success(['offer' => (new OfferResource($offer))->resolve($request), 'agreed_price' => Format::rupiah($offer->price)]);
    }

    public function rejectOffer(Request $request, DealService $service, int $id): JsonResponse
    {
        $offer = $service->decideOffer($request->user(), $id, false);
        return ApiResponse::success((new OfferResource($offer))->resolve($request));
    }

    public function propose(StoreCodProposalRequest $request, DealService $service, int $id): JsonResponse
    {
        $proposal = $service->propose($request->user(), $id, $request->validated());
        return ApiResponse::created((new CodProposalResource($proposal))->resolve($request));
    }

    public function approve(Request $request, DealService $service, int $id): JsonResponse
    {
        [$proposal, $status] = $service->decideCod($request->user(), $id, true);
        return ApiResponse::success(['proposal' => (new CodProposalResource($proposal))->resolve($request), 'context_status' => $status]);
    }

    public function rejectCod(Request $request, DealService $service, int $id): JsonResponse
    {
        [$proposal] = $service->decideCod($request->user(), $id, false);
        return ApiResponse::success((new CodProposalResource($proposal))->resolve($request));
    }

    public function schedules(IndexCodScheduleRequest $request, DealService $service): JsonResponse
    {
        $items = $service->schedules($request->user(), $request->validated('month'));
        return ApiResponse::success(CodScheduleResource::collection($items)->resolve($request));
    }
}
