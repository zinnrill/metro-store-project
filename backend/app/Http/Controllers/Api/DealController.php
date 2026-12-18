<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\DealService;
use App\Support\ApiResponse;
use App\Support\BackendBPayload as Payload;
use App\Support\Format;
use Illuminate\Http\Request;

class DealController extends Controller
{
    public function offer(Request $request, DealService $service, int $id)
    {
        $data = $request->validate(['price' => 'required|integer|min:1|max:9999999999999', 'message' => 'nullable|string|max:500']);
        return ApiResponse::created(Payload::offer($service->offer($request->user(), $id, $data)));
    }

    public function accept(Request $request, DealService $service, int $id)
    {
        $offer = $service->decideOffer($request->user(), $id, true);
        return ApiResponse::success(['offer' => Payload::offer($offer), 'agreed_price' => Format::rupiah($offer->price)]);
    }

    public function rejectOffer(Request $request, DealService $service, int $id)
    {
        return ApiResponse::success(Payload::offer($service->decideOffer($request->user(), $id, false)));
    }

    public function propose(Request $request, DealService $service, int $id)
    {
        $data = $request->validate(['place' => 'required|string|max:255', 'scheduled_at' => 'required|date|after:now', 'note' => 'nullable|string|max:500']);
        return ApiResponse::created(Payload::cod($service->propose($request->user(), $id, $data)));
    }

    public function approve(Request $request, DealService $service, int $id)
    {
        [$proposal, $status] = $service->decideCod($request->user(), $id, true);
        return ApiResponse::success(['proposal' => Payload::cod($proposal), 'context_status' => $status]);
    }

    public function rejectCod(Request $request, DealService $service, int $id)
    {
        [$proposal] = $service->decideCod($request->user(), $id, false);
        return ApiResponse::success(Payload::cod($proposal));
    }

    public function schedules(Request $request, DealService $service)
    {
        $data = $request->validate(['month' => 'sometimes|required|date_format:Y-m']);
        $items = $service->schedules($request->user(), $data['month'] ?? null);
        return ApiResponse::success($items->map(fn ($p) => [
            'id' => (int) $p->id, 'conversation_id' => (int) $p->conversation_id,
            'context' => Payload::context($p->conversation, true),
            'peer' => Payload::peer($p->conversation, $request->user()),
            'place' => $p->place, 'scheduled_at' => Format::iso($p->scheduled_at), 'note' => $p->note,
        ])->all());
    }
}
