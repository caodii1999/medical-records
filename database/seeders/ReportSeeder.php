<?php

// database/seeders/ReportSeeder.php

namespace Database\Seeders;

use App\Services\Admin\StaffService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Dữ liệu mẫu mặc định: 10–20 dòng cho các bảng nghiệp vụ, đủ mọi trạng thái, có hàng đợi của hôm nay.
 *
 * Lượt khám, hóa đơn, tồn kho đều tạo qua SP và trigger như khi dùng thật, nên số liệu luôn khớp nhau.
 * Ngày tính theo hôm nay: sang ngày khác muốn có lại hàng đợi thì chạy migrate:fresh --seed.
 */
class ReportSeeder extends Seeder
{
    /** Số lượt khám cũ sinh thêm, DemoSeeder tăng lên. */
    protected int $historyVisits = 0;

    /** Thuốc theo mã: [số lượng, cách dùng] */
    private const DOSAGES = [
        'paracetamol_500' => [10, 'Uống 1 viên khi sốt hoặc đau, cách nhau ít nhất 6 giờ'],
        'paracetamol_250_sachet' => [10, 'Uống 1 gói khi sốt trên 38,5°C, cách nhau ít nhất 6 giờ'],
        'amoxicillin_500' => [14, 'Uống 1 viên sáng, 1 viên tối, sau ăn'],
        'amoxicillin_clavulanic_625' => [14, 'Uống 1 viên sáng, 1 viên tối, đầu bữa ăn'],
        'cetirizine_10' => [10, 'Uống 1 viên buổi tối'],
        'loratadine_10' => [10, 'Uống 1 viên buổi sáng'],
        'fexofenadine_180' => [10, 'Uống 1 viên buổi sáng, trước ăn'],
        'ambroxol_30' => [15, 'Uống 1 viên, ngày 3 lần, sau ăn'],
        'acetylcysteine_200' => [15, 'Pha 1 gói với nước, ngày 3 lần'],
        'esomeprazole_40' => [14, 'Uống 1 viên buổi sáng, trước ăn 30 phút'],
        'domperidone_10' => [20, 'Uống 1 viên, ngày 3 lần, trước ăn'],
        'ors_sachet' => [10, 'Pha 1 gói với 200 ml nước, uống từng ngụm nhỏ'],
        'smectite_3g' => [9, 'Pha 1 gói với nước, ngày 3 lần'],
        'amlodipine_5' => [30, 'Uống 1 viên buổi sáng'],
        'atorvastatin_20' => [30, 'Uống 1 viên buổi tối'],
        'metformin_850' => [60, 'Uống 1 viên sáng, 1 viên tối, sau ăn'],
        'sodium_chloride_nasal' => [1, 'Xịt mỗi bên mũi 2 lần, ngày 3 lần'],
        'ciprofloxacin_ear' => [1, 'Nhỏ 4 giọt vào tai đau, ngày 2 lần'],
        'hydrocortisone_cream' => [1, 'Bôi lớp mỏng lên vùng da bệnh, ngày 2 lần'],
        'clotrimazole_cream' => [1, 'Bôi lên vùng da bệnh, ngày 2 lần'],
        'permethrin_cream' => [1, 'Bôi toàn thân buổi tối, tắm sạch sau 8 giờ'],
    ];

    /** Ca bệnh theo chuyên khoa: [mã ICD-10, triệu chứng, khám, hướng điều trị, thuốc] */
    private const CASES = [
        'internal_medicine' => [
            ['I10', 'Đau đầu vùng chẩm, thỉnh thoảng chóng mặt', 'Tim đều, phổi trong', 'Ăn giảm muối, đo huyết áp hằng ngày, tái khám sau 1 tháng', ['amlodipine_5', 'atorvastatin_20']],
            ['E11.9', 'Khát nước, tiểu nhiều', 'Thể trạng thừa cân, bàn chân không loét', 'Giảm tinh bột, tập thể dục, tái khám sau 1 tháng', ['metformin_850']],
            ['K21.9', 'Ợ nóng, nóng rát sau xương ức sau ăn', 'Bụng mềm, ấn đau nhẹ thượng vị', 'Không ăn khuya, tránh cà phê và đồ chua', ['esomeprazole_40', 'domperidone_10']],
            ['J20.9', 'Ho có đờm 4 ngày, sốt nhẹ', 'Phổi có ran ẩm rải rác', 'Uống nhiều nước, nghỉ ngơi', ['ambroxol_30', 'paracetamol_500']],
        ],
        'pediatrics' => [
            ['J00', 'Chảy mũi, hắt hơi 2 ngày', 'Họng đỏ nhẹ, phổi trong', 'Vệ sinh mũi, theo dõi nhiệt độ', ['sodium_chloride_nasal', 'paracetamol_250_sachet']],
            ['A09.0', 'Đi ngoài phân lỏng 5 lần một ngày', 'Không có dấu mất nước', 'Bù nước, ăn loãng, tái khám nếu sốt cao', ['ors_sachet', 'smectite_3g']],
            ['Z00.1', 'Khám sức khỏe định kỳ', 'Phát triển bình thường theo tuổi', 'Tiêm chủng đúng lịch', []],
        ],
        'ent' => [
            ['J30.4', 'Hắt hơi, ngứa mũi khi trời lạnh', 'Niêm mạc mũi nhợt', 'Tránh bụi, giữ ấm', ['loratadine_10', 'sodium_chloride_nasal']],
            ['J01.9', 'Đau nặng vùng mặt, chảy mũi đặc 1 tuần', 'Ấn đau vùng xoang hàm', 'Rửa mũi hằng ngày', ['amoxicillin_clavulanic_625', 'acetylcysteine_200']],
            ['H60.9', 'Đau tai phải sau khi bơi', 'Ống tai ngoài đỏ, phù nề', 'Giữ tai khô', ['ciprofloxacin_ear', 'paracetamol_500']],
            ['H61.2', 'Ù tai trái', 'Ống tai trái đầy ráy', 'Đã lấy ráy tai', []],
        ],
        'dermatology' => [
            ['L20.9', 'Ngứa, da khô ở khuỷu tay', 'Mảng đỏ, bong vảy', 'Dưỡng ẩm hằng ngày', ['hydrocortisone_cream', 'cetirizine_10']],
            ['B35.4', 'Ngứa vùng lưng 2 tuần', 'Mảng tròn, bờ rõ', 'Giữ da khô, không mặc chung quần áo', ['clotrimazole_cream']],
            ['L50.9', 'Nổi mẩn ngứa sau khi ăn hải sản', 'Sẩn phù rải rác', 'Tránh thức ăn nghi ngờ', ['fexofenadine_180']],
            ['B86', 'Ngứa nhiều về đêm', 'Mụn nước ở kẽ ngón tay', 'Giặt sạch chăn màn, điều trị cả nhà', ['permethrin_cream']],
        ],
    ];

    /** @var array<string, int> bộ nhớ đệm "bảng.mã" => id */
    private array $ids = [];

    /** @var array<string, object{id: int, account_id: int}> */
    private array $doctors = [];

    /** 0 giờ hôm nay theo giờ thật. */
    private Carbon $today;

    private int $receptionist;

    private int $admin;

    public function run(StaffService $staff): void
    {
        mt_srand(20261227);
        $this->today = now()->startOfDay();
        $this->call(TestAccountSeeder::class);
        $this->seedStaff($staff);

        try {
            // Mở phòng khám: nhập hồ sơ và nhập kho trước lượt khám đầu tiên.
            $this->travelTo($this->day(-200, 8));
            $patients = $this->seedPatients();
            $this->seedStock();
            $this->seedHistory($patients);
            $this->seedRecentVisits($patients);
            $this->seedToday($patients);
        } finally {
            $this->travelTo(null);
        }

        DB::statement('CALL sp_create_daily_notifications()');
    }

    /** Đổi giờ của PHP và của kết nối MySQL, để NOW(), CURDATE() trong SP trả về ngày trong quá khứ. */
    private function travelTo(?Carbon $time): void
    {
        Carbon::setTestNow($time);
        DB::statement('SET TIMESTAMP = '.($time?->timestamp ?? 'DEFAULT'));
    }

    /** Mốc giờ cách hôm nay $offset ngày (âm là quá khứ). */
    private function day(int $offset, int $hour = 0, int $minute = 0): Carbon
    {
        return $this->today->copy()->addDays($offset)->setTime($hour, $minute);
    }

    private function id(string $table, string $code): int
    {
        return $this->ids["$table.$code"] ??= DB::table($table)->where('code', $code)->sole('id')->id;
    }

    /**
     * @template T
     *
     * @param  array<int, T>  $items
     * @return T
     */
    private function pick(array $items): mixed
    {
        return $items[mt_rand(0, count($items) - 1)];
    }

    private function seedStaff(StaffService $service): void
    {
        $people = [
            ['bacsi2', 'Nguyễn Thanh Bình', 'doctor', 'internal_medicine'],
            ['bacsi3', 'Trần Thu Hà', 'doctor', 'pediatrics'],
            ['bacsi4', 'Lê Quang Minh', 'doctor', 'pediatrics'],
            ['bacsi5', 'Phạm Ngọc Lan', 'doctor', 'ent'],
            ['bacsi6', 'Võ Hoàng Nam', 'doctor', 'ent'],
            ['bacsi7', 'Đặng Mỹ Linh', 'doctor', 'dermatology'],
            ['bacsi8', 'Bùi Đức Anh', 'doctor', 'dermatology'],
            ['letan3', 'Hồ Thị Kim Ngân', 'receptionist', null],
        ];
        foreach ($people as [$email, $name, $role, $specialty]) {
            $service->create([
                'email' => "$email@phongkham.test",
                'password' => env('SEED_DEFAULT_PASSWORD', 'Test@12345'),
                'full_name' => $name,
                'role' => $role,
                'specialty' => $specialty,
            ]);
        }

        $accounts = DB::table('accounts')->pluck('id', 'email');
        $this->receptionist = $accounts['letan1@phongkham.test'];
        $this->admin = $accounts['admin@phongkham.test'];
        foreach (DB::table('staff')->whereNotNull('specialty_id')->get(['id', 'account_id']) as $doctor) {
            $this->doctors[strtok($accounts->search($doctor->account_id), '@')] = $doctor;
        }

        // Nhân viên đã nghỉ: tài khoản bị khóa.
        DB::table('accounts')->where('id', $accounts['letan3@phongkham.test'])->update(['is_active' => false]);
        DB::table('staff')->where('account_id', $accounts['letan3@phongkham.test'])->update(['is_active' => false]);
    }

    /**
     * @return array<int, int> id bệnh nhân theo thứ tự khai báo, bắt đầu từ 1
     */
    private function seedPatients(): array
    {
        // [họ tên, tuổi, giới tính, có CCCD, có số điện thoại]
        $people = [
            1 => ['Nguyễn Văn Hùng', 58, 'male', true, true],
            ['Trần Thị Mai', 45, 'female', true, true],
            ['Lê Gia Bảo', 5, 'male', false, true],
            ['Phạm Thị Hồng', 72, 'female', true, true],
            ['Hoàng Minh Tuấn', 33, 'male', true, true],
            ['Vũ Ngọc Ánh', 27, 'female', true, true],
            ['Đỗ Khánh An', 3, 'female', false, true],
            ['Bùi Quốc Việt', 41, 'male', true, true],
            ['Ngô Thị Thảo', 30, 'female', true, true],
            ['Đinh Công Thành', 66, 'male', true, false],
            ['Lý Bảo Châu', 19, 'other', true, true],
            ['Phan Thị Yến', 38, 'female', true, true],
            ['Trương Hữu Phúc', 50, 'male', true, true],
            // Hồ sơ nghi trùng: cùng họ tên, ngày sinh, số điện thoại với bệnh nhân 2, chưa nhập CCCD.
            ['Trần Thị Mai', 45, 'female', false, true],
            // Bệnh nhân mới, chưa khám lần nào.
            ['Mai Anh Khoa', 24, 'male', true, true],
        ];
        // Bệnh nhân thêm cho DemoSeeder: khoảng 4 lượt khám mỗi người.
        $last = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Huỳnh', 'Phan', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Dương'];
        $names = [
            'male' => ['Văn Long', 'Minh Quân', 'Hữu Tài', 'Đức Thịnh', 'Quang Huy', 'Tuấn Kiệt', 'Thành Đạt', 'Gia Huy'],
            'female' => ['Thị Lan', 'Ngọc Trâm', 'Thu Hương', 'Mỹ Duyên', 'Thanh Trúc', 'Bích Ngọc', 'Phương Anh', 'Kim Oanh'],
        ];
        for ($i = 0; $i < intdiv($this->historyVisits, 4); $i++) {
            $gender = $this->pick(['male', 'female']);
            $people[] = [$this->pick($last).' '.$this->pick($names[$gender]), mt_rand(2, 80), $gender, true, true];
        }

        $ids = [];
        foreach ($people as $i => [$name, $age, $gender, $hasCitizenId, $hasPhone]) {
            $same = $i === 14 ? 2 : $i;
            $ids[$i] = DB::table('patients')->insertGetId([
                'full_name' => $name,
                'date_of_birth' => now()->subYears($age)->subDays($same * 17)->toDateString(),
                'gender' => $gender,
                // Đầu số 000 và 0900000xxx: nhìn là biết số giả.
                'citizen_id' => $hasCitizenId ? sprintf('000%09d', $i) : null,
                'phone' => $hasPhone ? sprintf('0900000%03d', $same) : null,
                'address' => "Số $i, đường số ".($i % 9 + 1).', Thành phố Hồ Chí Minh',
                'created_by' => $this->receptionist,
            ]);
            DB::table('patients')->where('id', $ids[$i])->update(['patient_code' => sprintf('BN%06d', $ids[$i])]);
        }

        $histories = [
            [1, 'Tăng huyết áp', 'Phát hiện 5 năm trước'], [1, 'Rối loạn mỡ máu', null], [2, 'Viêm dạ dày', null],
            [4, 'Đái tháo đường típ 2', 'Đang điều trị'], [4, 'Thoái hóa khớp gối', null], [5, 'Viêm mũi dị ứng', 'Nặng hơn khi trời lạnh'],
            [6, 'Viêm da cơ địa', 'Từ nhỏ'], [8, 'Trào ngược dạ dày – thực quản', null], [10, 'Tăng huyết áp', null], [13, 'Mổ ruột thừa', 'Năm 2015'],
        ];
        foreach ($histories as [$patient, $condition, $note]) {
            DB::table('patient_medical_histories')->insert([
                'patient_id' => $ids[$patient], 'condition_name' => $condition, 'note' => $note, 'created_by' => $this->receptionist,
            ]);
        }

        // [bệnh nhân, mã thuốc hoặc null, hoạt chất hoặc null, phản ứng]
        $allergies = [
            [2, null, 'Amoxicillin', 'Nổi mẩn đỏ toàn thân'], [5, 'ibuprofen_400', null, 'Khó thở'], [6, null, 'Cefuroxim', 'Phù mặt'],
            [8, 'paracetamol_500', null, 'Nổi mẩn ngứa'], [9, null, 'Loratadin', 'Buồn nôn'], [12, null, 'Clarithromycin', 'Tiêu chảy'],
            [13, 'azithromycin_500', null, 'Nổi mẩn đỏ'], [3, null, 'Ibuprofen', 'Nổi mẩn đỏ'], [10, null, 'Metformin', 'Tiêu chảy'],
            [11, 'cetirizine_10', null, 'Chóng mặt'],
        ];
        foreach ($allergies as [$patient, $drug, $ingredient, $reaction]) {
            DB::table('patient_allergies')->insert([
                'patient_id' => $ids[$patient], 'drug_id' => $drug ? $this->id('drugs', $drug) : null,
                'active_ingredient' => $ingredient, 'reaction' => $reaction, 'created_by' => $this->receptionist,
            ]);
        }

        return $ids;
    }

    private function seedStock(): void
    {
        // Thuốc cố tình để dưới mức tồn tối thiểu (0 = hết hàng).
        $low = ['clarithromycin_500' => 25, 'salbutamol_inhaler' => 4, 'methylprednisolone_16' => 0];

        foreach (DB::table('drugs')->get(['id', 'code', 'min_stock']) as $drug) {
            $quantity = $low[$drug->code] ?? $drug->min_stock * 10;
            if ($quantity > 0) {
                $this->importBatch($drug->id, 'L01', $this->day(300), $quantity);
            }
        }

        // Thuốc nhiều lô: cấp phát phải trừ lô hết hạn trước.
        $this->importBatch($this->id('drugs', 'paracetamol_500'), 'L02', $this->day(20), 400);
        $this->importBatch($this->id('drugs', 'amlodipine_5'), 'L02', $this->day(25), 90);
        $this->importBatch($this->id('drugs', 'loratadine_10'), 'L02', $this->day(150), 100);
        // Lô đã hết hạn nhưng còn trong kho.
        $this->importBatch($this->id('drugs', 'ibuprofen_400'), 'L00', $this->day(-10), 30);
    }

    private function importBatch(int $drugId, string $number, Carbon $expiry, int $quantity): void
    {
        $batch = DB::table('drug_batches')->insertGetId([
            'drug_id' => $drugId, 'batch_number' => $number, 'expiry_date' => $expiry->toDateString(), 'created_by' => $this->admin,
        ]);
        DB::table('stock_movements')->insert([
            'drug_batch_id' => $batch, 'quantity' => $quantity, 'note' => 'Nhập kho', 'created_by' => $this->admin,
        ]);
    }

    /**
     * Lượt khám cũ trải đều 180 ngày cho biểu đồ và báo cáo.
     *
     * @param  array<int, int>  $patients
     */
    private function seedHistory(array $patients): void
    {
        $keys = array_keys($this->doctors);
        for ($i = 0; $i < $this->historyVisits; $i++) {
            $this->travelTo($this->day(-180 + intdiv($i * 180, $this->historyVisits), 8, mt_rand(0, 480)));

            $doctor = $this->pick($keys);
            $isChild = in_array($doctor, ['bacsi3', 'bacsi4'], true);
            $candidates = DB::table('patients')->whereIn('id', $patients)
                ->where('date_of_birth', $isChild ? '>' : '<=', now()->subYears(16)->toDateString())
                ->whereNotIn('id', DB::table('visits')->where('visit_date', now()->toDateString())->select('patient_id'))
                ->orderBy('id')->pluck('id')->all();
            $visit = $this->createVisit($this->pick($candidates), $doctor);
            if (mt_rand(1, 20) === 1) {
                $this->cancel($visit);
            } else {
                $this->callNext($doctor);
                $this->examine($visit, $doctor);
                $this->pay($visit, $this->pick(['cash', 'bank_transfer']));
                $this->dispense($visit);
            }
        }
    }

    /**
     * Lượt khám trong 4 tuần gần đây, soạn sẵn để đủ trường hợp.
     *
     * @param  array<int, int>  $p
     */
    private function seedRecentVisits(array $p): void
    {
        // [cách đây mấy ngày, bệnh nhân, bác sĩ, ca bệnh]
        $visits = [
            [28, 1, 'bacsi1', 0], [27, 4, 'bacsi1', 1], [21, 3, 'bacsi3', 0], [20, 5, 'bacsi5', 0], [14, 1, 'bacsi1', 0],
            [13, 6, 'bacsi7', 0], [10, 7, 'bacsi3', 1], [9, 8, 'bacsi2', 2], [7, 2, 'bacsi5', 1], [3, 1, 'bacsi1', 0],
        ];
        foreach ($visits as $i => [$daysAgo, $patient, $doctor, $case]) {
            $this->travelTo($this->day(-$daysAgo, 8, 30));
            // Bệnh nhân 1 tái khám theo lịch hẹn.
            $appointment = $patient === 1 && $i > 0 ? $this->book($p[1], $doctor, now()->setTime(9, 0), 'booked', true) : null;
            $visit = $this->createVisit($p[$patient], $doctor, $patient === 4 ? 'elderly' : null, $appointment);
            $this->callNext($doctor);
            $this->examine($visit, $doctor, $case);
            $this->pay($visit, $i % 3 === 0 ? 'bank_transfer' : 'cash');
            $this->dispense($visit);

            if (in_array($daysAgo, [28, 13], true)) {
                DB::table('record_addenda')->insert([
                    'medical_record_id' => DB::table('medical_records')->where('visit_id', $visit)->value('id'),
                    'content' => 'Bổ sung: bệnh nhân gọi lại, báo đã đỡ, tiếp tục dùng thuốc theo đơn.',
                    'created_by' => $this->doctors[$doctor]->account_id,
                ]);
            }
        }

        $this->travelTo($this->day(-5, 9));
        $this->cancel($this->createVisit($p[12], 'bacsi8'));

        $this->book($p[9], 'bacsi2', $this->day(-6, 14), 'no_show');
        $this->book($p[13], 'bacsi6', $this->day(-2, 10), 'no_show');
        $this->book($p[8], 'bacsi2', $this->day(-1, 15, 30), 'cancelled');
        $this->book($p[10], 'bacsi1', $this->day(3, 9, 30), 'cancelled');
        $this->book($p[5], 'bacsi5', $this->day(1, 8, 30), 'booked', true);
        $this->book($p[6], 'bacsi7', $this->day(1, 10));
        $this->book($p[1], 'bacsi1', $this->day(27, 9), 'booked', true);
        $this->book($p[4], 'bacsi1', $this->day(5, 9), 'booked', true);

        // Thông báo của hôm qua, đã đọc.
        $this->travelTo($this->day(-1, 7));
        DB::statement('CALL sp_create_daily_notifications()');
        DB::table('notifications')->insert([
            'account_id' => $this->receptionist, 'notification_type_id' => $this->id('notification_types', 'duplicate_patient'),
            'title' => 'Hồ sơ nghi trùng: Trần Thị Mai', 'content' => 'Trùng họ tên, ngày sinh và số điện thoại với một hồ sơ đã có.',
            'entity_type' => 'patients', 'entity_id' => $p[14],
        ]);
        DB::table('notifications')->update(['read_at' => now()->addHour()]);
    }

    /**
     * Hôm nay: bác sĩ 1 có đủ mọi trạng thái, bác sĩ 3 và 7 có người chờ.
     *
     * @param  array<int, int>  $p
     */
    private function seedToday(array $p): void
    {
        $this->travelTo(null);
        // Buổi khám dài 3 giờ và kết thúc lúc chạy seeder; chạy ngay sau nửa đêm thì rút ngắn cho vừa trong ngày.
        $now = now();
        $scale = min(1, $this->today->diffInMinutes($now) / 180);
        $step = fn (int $minutes) => $this->travelTo($now->copy()->subSeconds((int) ((180 - $minutes) * 60 * $scale)));

        $step(0);

        $this->book($p[15], 'bacsi1', $this->day(0, 16));
        $appointment = $this->book($p[5], 'bacsi1', now());

        $completed = $this->createVisit($p[5], 'bacsi1', null, $appointment);
        $notDispensed = $this->createVisit($p[8], 'bacsi1');
        $unpaid = $this->createVisit($p[9], 'bacsi1');
        $noInvoice = $this->createVisit($p[13], 'bacsi1');
        $inProgress = $this->createVisit($p[2], 'bacsi1');

        $step(20);
        $this->callNext('bacsi1');
        $this->examine($completed, 'bacsi1', 3);
        $this->pay($completed, 'cash');
        $this->dispense($completed);

        $step(45);
        $this->callNext('bacsi1');
        $this->examine($notDispensed, 'bacsi1', 2);
        $this->pay($notDispensed, 'bank_transfer');

        $step(70);
        $this->callNext('bacsi1');
        $this->examine($unpaid, 'bacsi1', 1);
        $this->createInvoice($unpaid);

        $step(95);
        $this->callNext('bacsi1');
        $this->examine($noInvoice, 'bacsi1', 3);

        // Đang khám: bệnh nhân 2 dị ứng Amoxicillin, bác sĩ vẫn kê và ghi lý do; chưa khóa bệnh án.
        $step(120);
        $this->callNext('bacsi1');
        $this->examine($inProgress, 'bacsi1', 3, lock: false);
        DB::table('prescription_items')->insert([
            'prescription_id' => DB::table('prescriptions as p')->join('medical_records as r', 'r.id', '=', 'p.medical_record_id')
                ->where('r.visit_id', $inProgress)->value('p.id'),
            'drug_id' => $this->id('drugs', 'amoxicillin_500'), 'quantity' => 14, 'dosage' => self::DOSAGES['amoxicillin_500'][1],
            'allergy_override_reason' => 'Đã hỏi lại, bệnh nhân từng dùng Amoxicillin sau đó không bị phản ứng',
        ]);

        // Hàng đợi: người ưu tiên có số lớn hơn nhưng được gọi trước.
        $step(130);
        $this->createVisit($p[11], 'bacsi1');
        $this->createVisit($p[12], 'bacsi1');
        $this->createVisit($p[4], 'bacsi1', 'elderly');
        $this->cancel($this->createVisit($p[6], 'bacsi1'));
        $this->createVisit($p[3], 'bacsi3');
        $this->createVisit($p[7], 'bacsi3', 'young_child');
        $this->createVisit($p[10], 'bacsi7', 'elderly');
    }

    private function book(int $patient, string $doctor, Carbon $at, string $status = 'booked', bool $isFollowUp = false): int
    {
        return DB::table('appointments')->insertGetId([
            'patient_id' => $patient, 'doctor_id' => $this->doctors[$doctor]->id, 'scheduled_at' => $at,
            'appointment_status_id' => $this->id('appointment_statuses', $status), 'is_follow_up' => $isFollowUp,
            'reason' => $isFollowUp ? 'Tái khám' : 'Khám bệnh', 'created_by' => $this->receptionist,
        ]);
    }

    private function createVisit(int $patient, string $doctor, ?string $priority = null, ?int $appointment = null): int
    {
        return DB::selectOne('CALL sp_create_visit(?, ?, ?, ?, ?, ?)', [
            $patient, $this->doctors[$doctor]->id, $priority ? $this->id('priority_types', $priority) : null,
            $appointment, $appointment ? 'Khám theo lịch hẹn' : 'Khám bệnh', $this->receptionist,
        ])->visit_id;
    }

    private function callNext(string $doctor): void
    {
        DB::selectOne('CALL sp_call_next_patient(?)', [$this->doctors[$doctor]->id]);
    }

    private function cancel(int $visit): void
    {
        DB::table('visits')->where('id', $visit)->update(['visit_status_id' => $this->id('visit_statuses', 'cancelled')]);
    }

    /** Đo sinh hiệu, ghi bệnh án, chẩn đoán, kê đơn; mặc định khóa bệnh án. */
    private function examine(int $visitId, string $doctor, ?int $case = null, bool $lock = true): void
    {
        $account = $this->doctors[$doctor]->account_id;
        $visit = DB::table('visits as v')->join('patients as p', 'p.id', '=', 'v.patient_id')->join('specialties as s', 's.id', '=', 'v.specialty_id')
            ->where('v.id', $visitId)->first(['v.patient_id', 'p.date_of_birth', 's.code as specialty']);
        $cases = self::CASES[$visit->specialty];
        [$icd10, $symptoms, $examination, $plan, $drugs] = $case === null ? $this->pick($cases) : $cases[$case];

        $age = (int) Carbon::parse($visit->date_of_birth)->diffInYears(now());
        $systolic = $icd10 === 'I10' ? mt_rand(138, 158) : ($age < 16 ? mt_rand(90, 105) : mt_rand(108, 128));
        $vitalSigns = [
            'pulse' => $age < 16 ? mt_rand(88, 110) : mt_rand(66, 88), 'systolic_bp' => $systolic, 'diastolic_bp' => $systolic - mt_rand(38, 48),
            'temperature' => mt_rand(365, 378) / 10, 'spo2' => mt_rand(96, 99),
            'weight' => $age < 16 ? 9 + $age * 2.5 : 50 + $visit->patient_id % 25, 'height' => $age < 16 ? 78 + $age * 6 : 152 + $visit->patient_id % 25,
        ];
        foreach ($vitalSigns as $type => $value) {
            DB::table('vital_signs')->insert([
                'patient_id' => $visit->patient_id, 'visit_id' => $visitId, 'value' => $value, 'created_by' => $account,
                'vital_sign_type_id' => $this->id('vital_sign_types', $type), 'vital_sign_source_id' => $this->id('vital_sign_sources', 'clinic'),
            ]);
        }

        $record = DB::table('medical_records')->insertGetId([
            'visit_id' => $visitId, 'symptoms' => $symptoms, 'examination' => $examination, 'treatment_plan' => $plan, 'created_by' => $account,
        ]);
        DB::table('record_diagnoses')->insert(['medical_record_id' => $record, 'icd10_code_id' => $this->id('icd10_codes', $icd10), 'is_primary' => true]);
        if ($icd10 === 'I10') {
            DB::table('record_diagnoses')->insert(['medical_record_id' => $record, 'icd10_code_id' => $this->id('icd10_codes', 'E78.5'), 'is_primary' => false]);
        }

        $drugs = array_filter($drugs, fn (string $code) => ! DB::scalar('SELECT fn_has_drug_allergy(?, ?)', [$visit->patient_id, $this->id('drugs', $code)]));
        if ($drugs !== []) {
            $prescription = DB::table('prescriptions')->insertGetId([
                'medical_record_id' => $record, 'note' => 'Tái khám nếu triệu chứng nặng hơn', 'created_by' => $account,
            ]);
            foreach ($drugs as $code) {
                [$quantity, $dosage] = self::DOSAGES[$code];
                DB::table('prescription_items')->insert([
                    'prescription_id' => $prescription, 'drug_id' => $this->id('drugs', $code), 'quantity' => $quantity, 'dosage' => $dosage,
                ]);
            }
        }

        if ($lock) {
            DB::statement('CALL sp_lock_medical_record(?, ?)', [$record, $account]);
        }
    }

    private function createInvoice(int $visitId): int
    {
        $visit = DB::table('visits as v')->join('services as s', 's.specialty_id', '=', 'v.specialty_id')
            ->leftJoin('appointments as a', 'a.id', '=', 'v.appointment_id')->where('v.id', $visitId)->first(['s.id as service_id', 'a.is_follow_up']);
        $service = $visit->is_follow_up ? $this->id('services', 'exam_follow_up') : $visit->service_id;

        return DB::selectOne('CALL sp_create_invoice(?, ?, ?)', [$visitId, json_encode([$service]), $this->receptionist])->invoice_id;
    }

    private function pay(int $visitId, string $method): void
    {
        DB::table('invoices')->where('id', $this->createInvoice($visitId))->update([
            'paid_at' => now(), 'payment_method_id' => $this->id('payment_methods', $method), 'collected_by' => $this->receptionist,
        ]);
    }

    private function dispense(int $visitId): void
    {
        $prescription = DB::table('prescriptions as p')->join('medical_records as r', 'r.id', '=', 'p.medical_record_id')
            ->where('r.visit_id', $visitId)->value('p.id');
        if ($prescription !== null) {
            DB::statement('CALL sp_dispense_prescription(?, ?)', [$prescription, $this->receptionist]);
        }
    }
}
