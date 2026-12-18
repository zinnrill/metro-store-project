<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IndexConversationRequest;
use App\Http\Requests\IndexMessageRequest;
use App\Http\Requests\StoreConversationRequest;
use App\Http\Requests\StoreMessageRequest;
use App\Http\Resources\ConversationResource;
use App\Http\Resources\MessageResource;
use App\Services\ConversationService;
use App\Support\ApiResponse;
use App\Support\Format;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    public function index(IndexConversationRequest $request, ConversationService $service): JsonResponse
    {
        $page = $service->query($request->user())->orderByDesc('conversations.updated_at')->orderByDesc('conversations.id')->paginate($request->validated('per_page', 20));
        return ApiResponse::paginated($page, ConversationResource::collection($page->getCollection())->resolve($request));
    }

    public function store(StoreConversationRequest $request, ConversationService $service): JsonResponse
    {
        [$conversation, $created] = $service->open($request->user(), $request->validated());
        $payload = (new ConversationResource($conversation))->resolve($request);
        return $created ? ApiResponse::created($payload) : ApiResponse::success($payload);
    }

    public function messages(IndexMessageRequest $request, ConversationService $service, int $id): JsonResponse
    {
        $conversation = $service->participant($request->user(), $id);
        $messages = $conversation->messages()->where('id', '>', $request->validated('after_id', 0))->with(['sender', 'offer', 'codProposal'])->orderBy('id')->limit($request->validated('per_page', 100))->get();
        return ApiResponse::success(MessageResource::collection($messages)->resolve($request));
    }

    public function send(StoreMessageRequest $request, ConversationService $service, int $id): JsonResponse
    {
        $message = $service->send($request->user(), $id, $request->validated('body'));
        return ApiResponse::created((new MessageResource($message))->resolve($request));
    }

    public function read(Request $request, ConversationService $service, int $id): JsonResponse
    {
        return ApiResponse::success(['last_read_at' => Format::iso($service->read($request->user(), $id))]);
    }
}
