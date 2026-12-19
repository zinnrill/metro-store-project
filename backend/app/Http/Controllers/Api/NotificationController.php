<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IndexNotificationRequest;
use App\Http\Resources\InAppNotificationResource;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(IndexNotificationRequest $request): JsonResponse
    {
        $query = $request->user()->inAppNotifications();
        $unread = (clone $query)->whereNull('read_at')->count();
        match ($request->validated('status', 'all')) {
            'unread' => $query->whereNull('read_at'),
            'read' => $query->whereNotNull('read_at'),
            default => null,
        };
        $page = $query->orderByDesc('id')->paginate($request->validated('per_page', 20));
        $response = ApiResponse::paginated($page, InAppNotificationResource::collection($page->getCollection())->resolve($request));
        $payload = $response->getData(true);
        $payload['meta']['unread_count'] = $unread;
        return $response->setData($payload);
    }

    public function read(Request $request, int $id): JsonResponse
    {
        $query = $request->user()->inAppNotifications()->whereKey($id);
        $notification = (clone $query)->firstOrFail();
        (clone $query)->whereNull('read_at')->update(['read_at' => now()]);
        return ApiResponse::success((new InAppNotificationResource($notification->refresh()))->resolve($request));
    }

    public function readAll(Request $request): JsonResponse
    {
        $count = $request->user()->inAppNotifications()->whereNull('read_at')->update(['read_at' => now()]);
        return ApiResponse::success(['marked_count' => $count]);
    }
}
