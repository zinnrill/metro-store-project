<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    public const TYPE_GOODS = 'goods';
    public const TYPE_SERVICE = 'service';

    protected $fillable = ['name', 'type'];

    public function scopeOfType(Builder $query, string $type): Builder
    {
        return $query->where('type', $type);
    }
}
