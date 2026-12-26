<?php

// Các mục khác giữ mặc định của gói laravel/sanctum.
return [
    // Địa chỉ được đăng nhập bằng cookie: Vite (5173) và backend (8000)
    'stateful' => explode(',', env(
        'SANCTUM_STATEFUL_DOMAINS',
        'localhost:5173,127.0.0.1:5173,localhost:8000,127.0.0.1:8000',
    )),
];
