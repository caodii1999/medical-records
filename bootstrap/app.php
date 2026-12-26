<?php

use App\Exceptions\ApiExceptionRenderer;
use App\Http\Middleware\EnsurePermission;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Sanctum chế độ SPA: request từ frontend dùng cookie phiên + CSRF.
        $middleware->statefulApi();
        $middleware->alias(['permission' => EnsurePermission::class]);
        // Chỉ có API nên không chuyển hướng về trang đăng nhập; ApiExceptionRenderer trả 401.
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        ApiExceptionRenderer::register($exceptions);
    })->create();
