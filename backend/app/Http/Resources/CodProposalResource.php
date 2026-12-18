<?php

namespace App\Http\Resources;

use App\Support\Format;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CodProposalResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (int) $this->id, 'conversation_id' => (int) $this->conversation_id,
            'proposer_id' => (int) $this->proposer_id, 'place' => $this->place,
            'scheduled_at' => Format::iso($this->scheduled_at), 'note' => $this->note,
            'status' => $this->status, 'created_at' => Format::iso($this->created_at),
        ];
    }
}
