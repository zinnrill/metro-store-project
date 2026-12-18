<?php

// Worker untuk tes persaingan MySQL; tidak dirutekan sebagai endpoint aplikasi.
require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

try {
    $user = \App\Models\User::findOrFail((int) $argv[1]);
    $proposal = (int) $argv[2];
    fwrite(STDOUT, "ready\n");
    $app->make(\App\Services\DealService::class)->decideCod($user, $proposal, true);
    fwrite(STDOUT, "200\n");
} catch (\App\Exceptions\ApiException $e) {
    fwrite(STDOUT, $e->status."\n");
}
