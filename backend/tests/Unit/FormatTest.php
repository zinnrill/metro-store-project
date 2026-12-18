<?php

namespace Tests\Unit;

use App\Support\Format;
use Illuminate\Support\Carbon;
use PHPUnit\Framework\TestCase;

class FormatTest extends TestCase
{
    public function test_money_is_integer_rupiah_or_null(): void
    {
        $this->assertSame(310000, Format::rupiah('310000.00'));
        $this->assertSame(0, Format::rupiah('0.00'));
        $this->assertNull(Format::rupiah(null));
    }

    public function test_dates_are_serialized_in_utc(): void
    {
        $date = Carbon::parse('2026-12-20T14:00:00+07:00');

        $this->assertSame('2026-12-20T07:00:00Z', Format::iso($date));
        $this->assertNull(Format::iso(null));
    }
}
