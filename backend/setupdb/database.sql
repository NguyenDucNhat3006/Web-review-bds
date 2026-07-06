-- 1. Xóa sạch Database cũ nếu có và tạo lại mới tinh
DROP DATABASE IF EXISTS `sale_bds`;
CREATE DATABASE `sale_bds` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `sale_bds`;

-- 2. BẢNG QUẢN LÝ TÀI KHOẢN ADMIN (admins) - Cần thiết cho file admin.jsx đăng nhập
CREATE TABLE `admins` (
    `id` INT(11) AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL, -- Hỗ trợ lưu chuỗi mã hóa mật khẩu hoặc text thường công thức kiểm tra của bạn
    `name` VARCHAR(100) DEFAULT 'Quản trị viên',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chèn sẵn 1 tài khoản Admin mẫu để đăng nhập (Tài khoản: admin | Mật khẩu: admin123)
-- Lưu ý: Nếu code PHP của bạn kiểm tra bằng password_verify(), bạn cần cập nhật chuỗi hash tương ứng sau.
INSERT INTO `admins` (`username`, `password`, `name`) 
VALUES ('admin', 'admin123', 'HeliHomes Admin');


-- 3. BẢNG LƯU LỊCH SỬ CHAT BOT (chat_logs) - Dành cho tính năng HeliBot chat log
CREATE TABLE `chat_logs` (
    `id` INT(11) AUTO_INCREMENT PRIMARY KEY,
    `session_id` VARCHAR(100) DEFAULT NULL, -- Phân biệt phiên chat của từng khách
    `user_message` TEXT NOT NULL,          -- Câu hỏi của khách hàng
    `bot_response` TEXT NOT NULL,          -- Câu trả lời của bot
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 4. BẢNG QUẢN LÝ DỰ ÁN BẤT ĐỘNG SẢN (projects)
CREATE TABLE `projects` (
    `id` INT(11) AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `location` VARCHAR(255) NOT NULL,
    `price` VARCHAR(100) DEFAULT NULL,
    `type` VARCHAR(50) DEFAULT 'sale',
    `statusText` VARCHAR(100) DEFAULT 'Đang Mở Bán',
    `area` VARCHAR(100) DEFAULT NULL,
    `bedrooms` INT(11) DEFAULT 0,
    `bathrooms` INT(11) DEFAULT 0,
    `tagline` TEXT DEFAULT NULL,
    `image` TEXT DEFAULT NULL,
    `description` TEXT DEFAULT NULL,
    `amenities` TEXT DEFAULT NULL,
    `handover` VARCHAR(255) DEFAULT NULL,
    `legal` VARCHAR(255) DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 5. BẢNG KHÁCH HÀNG ĐĂNG KÝ FORM (subscribers) - Đã cấu hình đầy đủ 5 trường thông tin
CREATE TABLE `subscribers` (
    `id` INT(11) AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20) DEFAULT NULL,
    `email` VARCHAR(100) NOT NULL,
    `project_interest` VARCHAR(255) DEFAULT 'Tất cả dự án',
    `note` TEXT DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;