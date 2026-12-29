<?php

// lang/vi/validation.php
// Câu báo lỗi nhập liệu (422). Quy tắc chưa có ở đây sẽ hiện tiếng Anh: thêm dòng mới khi dùng tới.
// Tên trường hiển thị khai báo ở `attributes` cuối file.

return [
    'after' => ':Attribute phải sau :date.',
    'after_or_equal' => ':Attribute không được trước :date.',
    'array' => ':Attribute phải là danh sách.',
    'before' => ':Attribute phải trước :date.',
    'before_or_equal' => ':Attribute không được sau :date.',
    'boolean' => ':Attribute phải là đúng hoặc sai.',
    'date' => ':Attribute không phải ngày hợp lệ.',
    'date_format' => ':Attribute không đúng định dạng :format.',
    'distinct' => ':Attribute bị trùng.',
    'email' => ':Attribute không đúng định dạng.',
    'exists' => ':Attribute không tồn tại.',
    'gt' => ['numeric' => ':Attribute phải lớn hơn :value.'],
    'in' => ':Attribute không hợp lệ.',
    'integer' => ':Attribute phải là số nguyên.',
    'max' => [
        'array' => ':Attribute không được quá :max mục.',
        'numeric' => ':Attribute không được lớn hơn :max.',
        'string' => ':Attribute không được dài quá :max ký tự.',
    ],
    'min' => [
        'array' => ':Attribute phải có ít nhất :min mục.',
        'numeric' => ':Attribute phải từ :min trở lên.',
        'string' => ':Attribute phải có ít nhất :min ký tự.',
    ],
    'numeric' => ':Attribute phải là số.',
    'prohibited' => 'Không được gửi :attribute.',
    'prohibited_unless' => 'Không được nhập :attribute trong trường hợp này.',
    'regex' => ':Attribute không đúng định dạng.',
    'required' => 'Vui lòng nhập :attribute.',
    'required_if' => 'Vui lòng nhập :attribute.',
    'string' => ':Attribute phải là chữ.',
    'unique' => ':Attribute đã được sử dụng.',

    'attributes' => [
        'doctor_id' => 'bác sĩ',
        'email' => 'email',
        'from' => 'ngày bắt đầu',
        'full_name' => 'họ tên',
        'is_active' => 'trạng thái hoạt động',
        'password' => 'mật khẩu',
        'patient_id' => 'bệnh nhân',
        'phone' => 'số điện thoại',
        'priority_type' => 'đối tượng ưu tiên',
        'reason' => 'lý do khám',
        'role' => 'vai trò',
        'specialty' => 'chuyên khoa',
        'to' => 'ngày kết thúc',
    ],
];
