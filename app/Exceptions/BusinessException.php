<?php

// app/Exceptions/BusinessException.php

namespace App\Exceptions;

use RuntimeException;

/**
 * Lỗi nghiệp vụ do Service chủ động báo. ApiExceptionRenderer chuyển thành
 * response lỗi chuẩn: { "message": "...", "code": "UPPER_SNAKE_CASE" }.
 */
class BusinessException extends RuntimeException
{
    public function __construct(
        public readonly string $errorCode,
        string $message,
        public readonly int $status = 409,
    ) {
        parent::__construct($message);
    }
}
