<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ConversationService;
use App\Support\ApiResponse;
use App\Support\BackendBPayload as Payload;
use App\Support\Format;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ConversationController extends Controller
{
    public function index(Request $request, ConversationService $service)
    {
        $data = $request->validate(['page' => 'sometimes|integer|min:1', 'per_page' => 'sometimes|integer|min:1|max:100']);
        $page = $service->query($request->user())->orderByDesc('conversations.updated_at')->orderByDesc('conversations.id')->paginate($data['per_page'] ?? 20);
        return ApiResponse::paginated($page, $page->getCollection()->map(fn ($c) => Payload::conversation($c, $request->user()))->all());
    }

    public function store(Request $request, ConversationService $service)
    {
        $data = $request->validate(['listing_id' => 'nullable|integer|min:1', 'need_request_id' => 'nullable|integer|min:1']);
        if (isset($data['listing_id']) === isset($data['need_request_id'])) {
            throw ValidationException::withMessages(['listing_id' => ['Pilih tepat satu listing atau kebutuhan.']]);
        }
        [$conversation, $created] = $service->open($request->user(), $data);
        $payload = Payload::conversation($conversation, $request->user());
        return $created ? ApiResponse::created($payload) : ApiResponse::success($payload);
    }

    public function messages(Request $request, ConversationService $service, int $id)
    {
        $conversation = $service->participant($request->user(), $id);
        $data = $request->validate(['after_id' => 'sometimes|integer|min:0', 'per_page' => 'sometimes|integer|min:1|max:200']);
        $messages = $conversation->messages()->where('id', '>', $data['after_id'] ?? 0)->with(['sender', 'offer', 'codProposal'])->orderBy('id')->limit($data['per_page'] ?? 100)->get();
        return ApiResponse::success($messages->map(fn ($m) => Payload::message($m))->all());
    }

    public function send(Request $request, ConversationService $service, int $id)
    {
        $data = $request->validate(['body' => 'required|string|min:1|max:2000']);
        return ApiResponse::created(Payload::message($service->send($request->user(), $id, $data['body'])));
    }

    public function read(Request $request, ConversationService $service, int $id)
    {
        return ApiResponse::success(['last_read_at' => Format::iso($service->read($request->user(), $id))]);
    }
}
