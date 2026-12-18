<?php

namespace App\Support;

use Carbon\CarbonInterface;

/** Format nilai keluaran API. Dipakai semua Resource agar bentuknya seragam (Kontrak API Final bagian 1). */
class Format
{
    /** Uang selalu angka bulat rupiah, bukan string desimal: "310000.00" menjadi 310000. */
    public static function rupiah(mixed $value): ?int
    {
        return $value === null ? null : (int) round((float) $value);
    }

    /** Tanggal ISO 8601 UTC, contoh 2026-12-20T07:00:00Z. */
    public static function iso(?CarbonInterface $time): ?string
    {
        return $time?->copy()->utc()->format('Y-m-d\TH:i:s\Z');
    }
}
