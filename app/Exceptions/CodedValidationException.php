<?php

// app/Exceptions/CodedValidationException.php

namespace App\Exceptions;

use Illuminate\Validation\ValidationException;

/**
 * Lỗi 422 có mã lỗi nghiệp vụ riêng (ví dụ INVALID_CREDENTIALS) thay cho VALIDATION_ERROR,
 * vẫn giữ `errors` theo field đúng định dạng mặc định của Laravel.
 */
class CodedValidationException extends ValidationException
{
    public string $errorCode = 'VALIDATION_ERROR';

    /**
     * @param  array<string, string|list<string>>  $messages
     */
    public static function make(string $errorCode, array $messages): self
    {
        /** @var self $e */
        $e = static::withMessages($messages);
        $e->errorCode = $errorCode;

        return $e;
    }
}
