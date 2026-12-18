<?php

namespace App\Http\Middleware;

use App\Exceptions\ApiException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveBackendBAccount
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (!$user || !$user->isActive() || $user->deactivated_at !== null) {
            throw new ApiException('Akun tidak aktif.', 403);
        }

        return $next($request);
    }
}
