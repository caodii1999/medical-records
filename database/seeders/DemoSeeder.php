<?php

// database/seeders/DemoSeeder.php

namespace Database\Seeders;

/**
 * Dữ liệu demo: như ReportSeeder, thêm vài trăm lượt khám trải đều 5 tháng để biểu đồ và báo cáo có ý nghĩa.
 * Chạy: php artisan migrate:fresh --seed --seeder=DemoSeeder
 */
class DemoSeeder extends ReportSeeder
{
    protected int $historyVisits = 300;
}
