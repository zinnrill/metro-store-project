<?php

namespace App\Http\Resources;

use App\Support\Format;
use App\Support\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NeedRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (int) $this->id,
            'title' => $this->title,
            'type' => $this->category->type,
            'category' => $this->category->name,
            'category_id' => (int) $this->category_id,
            'budget' => Format::rupiah($this->budget),
            'deadline' => Format::iso($this->deadline),
            'description' => $this->description,
            'service_type' => $this->service_type,
            'duration' => $this->duration,
            'needed_at' => Format::iso($this->needed_at),
            'urgent' => $this->resource->isUrgent(),
            'photo_url' => Media::url($this->photo_path),
            'requester' => [
                'id' => (int) $this->user->id,
                'name' => $this->user->name,
                'program' => $this->user->studentProfile?->studyProgram?->name,
            ],
            'status' => $this->status,
            'offer_count' => (int) $this->offer_count,
            'created_at' => Format::iso($this->created_at),
        ];
    }
}
