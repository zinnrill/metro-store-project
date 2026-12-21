<?php

use App\Support\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\HttpKernel\Exception\TooManyRequestsHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // API tidak mempunyai named route login. Biarkan AuthenticationException
        // dirender sebagai JSON 401, termasuk ketika browser tidak meminta JSON.
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : route('login'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Semua error di /api/* dijawab JSON dengan bentuk yang sama (Kontrak API Final bagian 1):
        // {"success": false, "message": "...", "errors": {...}}
        $isApi = fn (Request $request): bool => $request->is('api/*') || $request->expectsJson();

        $exceptions->shouldRenderJsonWhen(fn (Request $request, Throwable $e): bool => $isApi($request));

        $exceptions->render(function (AuthenticationException $e, Request $request) use ($isApi) {
            return $isApi($request) ? ApiResponse::error('Belum login atau token tidak valid.', 401) : null;
        });

        $exceptions->render(function (ValidationException $e, Request $request) use ($isApi) {
            return $isApi($request) ? ApiResponse::error('Validation failed', 422, $e->errors()) : null;
        });

        $exceptions->render(function (AccessDeniedHttpException $e, Request $request) use ($isApi) {
            return $isApi($request) ? ApiResponse::error('Anda tidak berhak mengakses data ini.', 403) : null;
        });

        $exceptions->render(function (NotFoundHttpException $e, Request $request) use ($isApi) {
            return $isApi($request) ? ApiResponse::error('Data tidak ditemukan.', 404) : null;
        });

        $exceptions->render(function (MethodNotAllowedHttpException $e, Request $request) use ($isApi) {
            return $isApi($request) ? ApiResponse::error('Metode permintaan tidak diizinkan.', 405) : null;
        });

        $exceptions->render(function (TooManyRequestsHttpException $e, Request $request) use ($isApi) {
            return $isApi($request) ? ApiResponse::error('Terlalu banyak permintaan. Coba lagi sebentar.', 429) : null;
        });

        $exceptions->render(function (HttpExceptionInterface $e, Request $request) use ($isApi) {
            return $isApi($request)
                ? ApiResponse::error($e->getMessage() !== '' ? $e->getMessage() : 'Permintaan tidak dapat diproses.', $e->getStatusCode())
                : null;
        });
    })->create();
