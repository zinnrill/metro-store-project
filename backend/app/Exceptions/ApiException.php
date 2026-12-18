<?php

namespace App\Exceptions;

use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * Lempar ini dari service atau controller untuk jawaban error aturan bisnis:
 *   throw new ApiException('Iklan sudah terjual.', 409);
 * Langsung dirender sebagai {"success": false, "message": "..."}.
 */
class ApiException extends RuntimeException
{
    /** @param array<string, array<int, string>> $errors */
    public function __construct(
        string $message,
        public readonly int $status = 400,
        public readonly array $errors = [],
    ) {
        parent::__construct($message);
    }

    public function render($request): JsonResponse
    {
        return ApiResponse::error($this->getMessage(), $this->status, $this->errors);
    }

    /** true = tidak dicatat di log, karena ini error klien yang wajar. */
    public function report(): bool
    {
        return true;
    }
}
