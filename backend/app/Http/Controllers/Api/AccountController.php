<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateAccountRequest;
use App\Http\Resources\UserResource;
use App\Services\AccountService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return ApiResponse::success((new UserResource($request->user()))->resolve($request));
    }

    public function update(UpdateAccountRequest $request, AccountService $service): JsonResponse
    {
        $user = $service->update($request->user(), $request->validated());

        return ApiResponse::success((new UserResource($user))->resolve($request));
    }
}
