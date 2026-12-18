<?php

namespace App\Http\Resources;

use App\Support\Format;
use App\Models\Message;
use App\Support\BackendBPayload;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $last = $this->latestMessage;

        return [
            'id' => (int) $this->id,
            'context' => BackendBPayload::context($this->resource),
            'peer' => BackendBPayload::peer($this->resource, $request->user(), true),
            'last_message' => $last ? ['id' => (int) $last->id, 'type' => $last->message_type,
                'body' => in_array($last->message_type, [Message::TYPE_TEXT, Message::TYPE_SYSTEM], true) ? $last->body : null,
                'created_at' => Format::iso($last->created_at)] : null,
            'unread_count' => (int) $this->unread_count,
            'agreed_price' => Format::rupiah($this->agreed_price),
            'closed' => !$this->resource->isOpenForMessages(),
            'created_at' => Format::iso($this->created_at),
            'updated_at' => Format::iso($this->updated_at),
        ];
    }
}
