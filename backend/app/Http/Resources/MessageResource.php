<?php

namespace App\Http\Resources;

use App\Support\Format;
use App\Models\Message;
use App\Support\BackendBPayload;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $offer = $this->message_type === Message::TYPE_OFFER ? $this->offer : null;
        $cod = $this->message_type === Message::TYPE_COD ? $this->codProposal : null;

        return [
            'id' => (int) $this->id, 'conversation_id' => (int) $this->conversation_id,
            'type' => $this->message_type,
            'body' => in_array($this->message_type, [Message::TYPE_TEXT, Message::TYPE_SYSTEM], true) ? $this->body : null,
            'sender' => $this->message_type === Message::TYPE_SYSTEM ? null : BackendBPayload::person($this->sender),
            'offer' => $offer ? ['id' => (int) $offer->id, 'price' => Format::rupiah($offer->price),
                'message' => $offer->message, 'status' => $offer->status] : null,
            'cod' => $cod ? (new CodProposalResource($cod))->resolve($request) : null,
            'created_at' => Format::iso($this->created_at),
        ];
    }
}
