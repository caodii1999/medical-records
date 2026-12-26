<?php

// app/Http/Controllers/Api/V1/Auth/AuthController.php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\Auth\AuthUserResource;
use App\Services\Auth\AuthService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $auth) {}

    /** POST /api/v1/auth/login */
    public function login(LoginRequest $request): AuthUserResource
    {
        $account = $this->auth->login(
            $request,
            (string) $request->validated('email'),
            (string) $request->validated('password'),
        );

        return new AuthUserResource($account);
    }

    /** POST /api/v1/auth/logout */
    public function logout(Request $request): Response
    {
        $this->auth->logout($request);

        return response()->noContent();
    }

    /** GET /api/v1/auth/me */
    public function me(Request $request): AuthUserResource
    {
        return new AuthUserResource($this->auth->profile($request->user()));
    }
}
