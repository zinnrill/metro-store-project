<?php

namespace App\Http\Resources;

use App\Services\ListingCondition;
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
            'category_id' => (int) $this->category_id,
            'price' => Format::rupiah($this->price),
            'condition' => ListingCondition::normalize($this->condition),
            'service_terms' => $this->service_terms,
            'status' => $this->status,
            'photo_url' => Media::url($image?->image_path),
            'seller' => [
                'id' => (int) $seller->id,
                'name' => $seller->name,
                'program' => $seller->studentProfile?->studyProgram?->name,
            ],
            'created_at' => Format::iso($this->created_at),
        ];
    }
}
