<?php

// app/Support/SqlFileRunner.php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Chạy một file SQL trong database/sql/ (nguồn chính của schema).
 *
 * PDO không hiểu lệnh DELIMITER của mysql client, nên lớp này tự tách câu lệnh:
 * - Mặc định câu lệnh kết thúc bằng ";" ở cuối dòng.
 * - Dòng "DELIMITER $$" đổi ký tự kết thúc (dùng khi viết SP, trigger, function).
 * Nhờ vậy cùng một file chạy được bằng Laravel, phpMyAdmin, mysql client và Flyway.
 *
 * Tương đương PHP thuần: đọc file, tách câu, gọi $pdo->exec($sql) cho từng câu.
 */
class SqlFileRunner
{
    public static function run(string $fileName): void
    {
        $path = database_path('sql/'.$fileName);

        if (! is_file($path)) {
            throw new RuntimeException("Không tìm thấy file SQL: {$path}");
        }

        foreach (self::splitStatements((string) file_get_contents($path)) as $statement) {
            DB::unprepared($statement);
        }
    }

    /**
     * @return list<string>
     */
    public static function splitStatements(string $sql): array
    {
        $sql = str_replace("\r\n", "\n", $sql);
        $delimiter = ';';
        $buffer = '';
        $statements = [];

        foreach (explode("\n", $sql) as $line) {
            $trimmed = trim($line);

            if (preg_match('/^DELIMITER\s+(\S+)\s*$/i', $trimmed, $matches) === 1) {
                $delimiter = $matches[1];

                continue;
            }

            if ($buffer === '' && ($trimmed === '' || str_starts_with($trimmed, '--'))) {
                continue;
            }

            $buffer .= $line."\n";

            if (str_ends_with($trimmed, $delimiter)) {
                $statement = trim(substr(rtrim($buffer), 0, -strlen($delimiter)));
                if ($statement !== '') {
                    $statements[] = $statement;
                }
                $buffer = '';
            }
        }

        if (trim($buffer) !== '') {
            $statements[] = trim($buffer);
        }

        return $statements;
    }
}
