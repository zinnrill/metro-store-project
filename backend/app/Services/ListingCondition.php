<?php

namespace App\Services;

/**
 * Kontrak API memakai Baik/Layak. Label lama masih diterima dari klien
 * dan data demo, tanpa memerlukan migration atau perubahan model fondasi.
 */
final class ListingCondition
{
    public const INPUTS = ['Baik', 'Layak', 'Baru', 'Bekas · Baik', 'Bekas · Layak'];

    public static function normalize(?string $condition): ?string
    {
        return match ($condition) {
            'Baik', 'Baru', 'Bekas · Baik' => 'Baik',
            'Layak', 'Bekas · Layak' => 'Layak',
            default => null,
        };
    }

    public static function matchingStoredValues(string $condition): array
    {
        return match (self::normalize($condition)) {
            'Baik' => ['Baik', 'Baru', 'Bekas · Baik'],
            'Layak' => ['Layak', 'Bekas · Layak'],
            default => [],
        };
    }
}
