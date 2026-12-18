<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\ApiException;
use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Services\AccountService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function register(RegisterRequest $request, AccountService $service): JsonResponse
    {
        $result = $service->register($request->validated());

        return ApiResponse::created([
            'token' => $result['token'],
            'user' => (new UserResource($result['user']))->resolve($request),
        ]);
    }

    public function login(LoginRequest $request, AccountService $service): JsonResponse
    {
        $result = $service->login($request->validated());

        return ApiResponse::success([
            'token' => $result['token'],
            'user' => (new UserResource($result['user']))->resolve($request),
        ]);
    }

    public function logout(Request $request): Response
    {
        $token = $request->user()->currentAccessToken();
        if (!$token instanceof PersonalAccessToken) {
            throw new ApiException('Token tidak valid.', 401);
        }
        $token->delete();

        return ApiResponse::noContent();
    }
}
