<?php

namespace App\Http\Resources;

use App\Support\Format;
use App\Support\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ListingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $image = $this->images->first();
        $seller = $this->user;

        return [
            'id' => (int) $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'type' => $this->category->type,
            'category' => $this->category->name,
            'price' => Format::rupiah($this->price),
            'condition' => $this->condition,
            'service_terms' => $this->service_terms,
            'is_negotiable' => $this->is_negotiable,
            'status' => $this->status,
            'photo_url' => Media::url($image?->image_path),
            'seller' => [
                'id' => (int) $seller->id,
                'name' => $seller->name,
                'program' => $seller->studentProfile?->studyProgram?->name,
            ],
            'created_at' => Format::iso($this->created_at),
            'updated_at' => Format::iso($this->updated_at),
        ];
    }
}
