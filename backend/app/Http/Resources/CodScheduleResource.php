<?php

namespace App\Http\Resources;

use App\Support\Format;
use App\Support\BackendBPayload;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CodScheduleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (int) $this->id, 'conversation_id' => (int) $this->conversation_id,
            'context' => BackendBPayload::context($this->conversation, true),
            'peer' => BackendBPayload::peer($this->conversation, $request->user()),
            'place' => $this->place, 'scheduled_at' => Format::iso($this->scheduled_at), 'note' => $this->note,
        ];
    }
}
