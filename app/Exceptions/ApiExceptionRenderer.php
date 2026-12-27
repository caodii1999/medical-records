<?php

// app/Exceptions/ApiExceptionRenderer.php

namespace App\Exceptions;

use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

/**
 * Định dạng lỗi thống nhất cho mọi endpoint /api/*:
 *   { "message": "<câu tiếng Việt>", "code": "<MÃ_LỖI>", "errors": { field: [..] } (chỉ 422) }
 *
 * Lỗi do trigger/SP báo bằng SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '<MÃ_LỖI>: <mô tả>'
 * được tách mã lỗi ra và trả 409.
 */
class ApiExceptionRenderer
{
    public static function register(Exceptions $exceptions): void
    {
        // Lỗi nghiệp vụ không phải lỗi hệ thống: không ghi vào log.
        $exceptions->dontReport(BusinessException::class);
        $exceptions->dontReportWhen(fn (Throwable $e) => $e instanceof QueryException && ($e->errorInfo[0] ?? null) === '45000');

        $exceptions->render(fn (Throwable $e, Request $request) => $request->is('api/*', 'sanctum/*') ? self::toResponse($e) : null);
    }

    private static function toResponse(Throwable $e): JsonResponse
    {
        return match (true) {
            $e instanceof BusinessException => self::error($e->status, $e->errorCode, $e->getMessage()),
            $e instanceof ValidationException => self::validation($e),
            $e instanceof AuthenticationException => self::error(401, 'UNAUTHENTICATED', 'Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.'),
            // Laravel đã đổi lỗi quyền, không tìm thấy model, sai CSRF token thành HttpException trước khi tới đây.
            $e instanceof HttpExceptionInterface => self::http($e->getStatusCode()),
            $e instanceof QueryException => self::database($e),
            default => self::serverError(),
        };
    }

    private static function error(int $status, string $code, string $message): JsonResponse
    {
        return response()->json(['message' => $message, 'code' => $code], $status);
    }

    private static function validation(ValidationException $e): JsonResponse
    {
        return response()->json([
            'message' => Arr::first(Arr::flatten($e->errors())),
            'code' => $e instanceof CodedValidationException ? $e->errorCode : 'VALIDATION_ERROR',
            'errors' => $e->errors(),
        ], $e->status);
    }

    private static function http(int $status): JsonResponse
    {
        return match ($status) {
            403 => self::error(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.'),
            404 => self::error(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu yêu cầu.'),
            419 => self::error(419, 'CSRF_TOKEN_MISMATCH', 'Phiên làm việc đã hết hạn, vui lòng tải lại trang.'),
            default => self::error($status, 'HTTP_ERROR', 'Yêu cầu không hợp lệ.'),
        };
    }

    private static function database(QueryException $e): JsonResponse
    {
        [$state, , $text] = ($e->errorInfo ?? []) + [null, null, ''];

        return $state === '45000' && preg_match('/^([A-Z][A-Z0-9_]+): *(.+)/su', $text, $m) === 1
            ? self::error(409, $m[1], $m[2])
            : self::serverError();
    }

    private static function serverError(): JsonResponse
    {
        return self::error(500, 'SERVER_ERROR', 'Có lỗi xảy ra, vui lòng thử lại.');
    }
}
