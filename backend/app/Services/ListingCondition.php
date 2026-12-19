<?php

namespace App\Services;

/**
 * Tiga kondisi kanonik mengikuti model listing dan aplikasi mobile.
 * Alias kontrak lama dan label web diterima tanpa kehilangan tier kondisi baru.
 */
final class ListingCondition
{
    public const INPUTS = [
        'Baru', 'Bekas · Baik', 'Bekas · Layak',
        'Baik', 'Layak', 'Bekas - Sangat Baik', 'Bekas - Baik',
    ];

    public static function normalize(?string $condition): ?string
    {
        return match ($condition) {
            'Baru' => 'Baru',
            'Baik', 'Bekas · Baik', 'Bekas - Sangat Baik' => 'Bekas · Baik',
            'Layak', 'Bekas · Layak', 'Bekas - Baik' => 'Bekas · Layak',
            default => null,
        };
    }

    public static function matchingStoredValues(string $condition): array
    {
        return match (self::normalize($condition)) {
            'Baru' => ['Baru'],
            'Bekas · Baik' => ['Baik', 'Bekas · Baik', 'Bekas - Sangat Baik'],
            'Bekas · Layak' => ['Layak', 'Bekas · Layak', 'Bekas - Baik'],
            default => [],
        };
    }
}
