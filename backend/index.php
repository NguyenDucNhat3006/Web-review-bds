<?php
// CORS headers - phải đặt trước mọi output
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept');
header('Access-Control-Max-Age: 86400');
header('Content-Type: application/json; charset=UTF-8');

// Xử lý preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config.php';

$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

// Parse JSON từ stdin
$raw_input = file_get_contents("php://input");
$inputData = json_decode($raw_input, true);

// ==========================================
// ENDPOINT: ĐĂNG NHẬP ADMIN (/api/login)
// ==========================================
if (preg_match('/\/api\/login\/?$/', $request_uri) && $method === 'POST') {
    $username = trim($inputData['username'] ?? '');
    $password = trim($inputData['password'] ?? '');

    if (empty($username) || empty($password)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Vui lòng nhập tài khoản và mật khẩu"], JSON_UNESCAPED_UNICODE);
        exit();
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM admins WHERE username = :username AND password = :password");
        $stmt->execute([
            ':username' => $username,
            ':password' => md5($password)
        ]);
        $admin = $stmt->fetch();

        if ($admin) {
            $token = base64_encode(random_bytes(16));
            echo json_encode(["success" => true, "token" => $token, "message" => "Đăng nhập thành công!"], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(401);
            echo json_encode(["success" => false, "message" => "Sai tài khoản hoặc mật khẩu!"], JSON_UNESCAPED_UNICODE);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Lỗi Database: " . $e->getMessage()], JSON_UNESCAPED_UNICODE);
    }
    exit();
}

// ==========================================
// ENDPOINT: PROJECTS CRUD (/api/projects)
// ==========================================
if (preg_match('/\/api\/projects(\/?.*)?$/', $request_uri, $matches)) {
    $projectId = null;
    if (preg_match('/\/api\/projects\/(\d+)/', $request_uri, $idMatch)) {
        $projectId = intval($idMatch[1]);
    }

    // GET: Lấy danh sách hoặc chi tiết dự án
    if ($method === 'GET') {
        try {
            if ($projectId) {
                $stmt = $pdo->prepare("SELECT * FROM projects WHERE id = :id");
                $stmt->execute([':id' => $projectId]);
                $project = $stmt->fetch();
                if ($project) {
                    echo json_encode($project, JSON_UNESCAPED_UNICODE);
                } else {
                    http_response_code(404);
                    echo json_encode(["message" => "Không tìm thấy dự án"], JSON_UNESCAPED_UNICODE);
                }
            } else {
                $stmt = $pdo->query("SELECT * FROM projects ORDER BY id DESC");
                $projects = $stmt->fetchAll();
                echo json_encode($projects, JSON_UNESCAPED_UNICODE);
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Lỗi: " . $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        exit();
    }

    // POST: Thêm mới dự án
    if ($method === 'POST') {
        if (!$inputData || empty($inputData['title']) || empty($inputData['price'])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Tiêu đề và Giá không được để trống"], JSON_UNESCAPED_UNICODE);
            exit();
        }

        try {
            $sql = "INSERT INTO projects (title, location, price, type, statusText, area, bedrooms, bathrooms, tagline, image, description, amenities, handover, legal) 
                    VALUES (:title, :location, :price, :type, :statusText, :area, :bedrooms, :bathrooms, :tagline, :image, :description, :amenities, :handover, :legal)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':title' => $inputData['title'] ?? '',
                ':location' => $inputData['location'] ?? '',
                ':price' => $inputData['price'] ?? '',
                ':type' => $inputData['type'] ?? 'sale',
                ':statusText' => $inputData['statusText'] ?? '',
                ':area' => $inputData['area'] ?? '',
                ':bedrooms' => intval($inputData['bedrooms'] ?? 0),
                ':bathrooms' => intval($inputData['bathrooms'] ?? 0),
                ':tagline' => $inputData['tagline'] ?? '',
                ':image' => $inputData['image'] ?? '',
                ':description' => $inputData['description'] ?? '',
                ':amenities' => $inputData['amenities'] ?? '',
                ':handover' => $inputData['handover'] ?? '',
                ':legal' => $inputData['legal'] ?? ''
            ]);
            http_response_code(201);
            echo json_encode(["success" => true, "message" => "Thêm dự án thành công!"], JSON_UNESCAPED_UNICODE);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Lỗi: " . $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        exit();
    }

    // PUT: Cập nhật dự án
    if ($method === 'PUT' && $projectId) {
        if (!$inputData) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Dữ liệu JSON không hợp lệ"], JSON_UNESCAPED_UNICODE);
            exit();
        }

        try {
            $sql = "UPDATE projects SET title = :title, location = :location, price = :price, type = :type, statusText = :statusText, 
                    area = :area, bedrooms = :bedrooms, bathrooms = :bathrooms, tagline = :tagline, image = :image, 
                    description = :description, amenities = :amenities, handover = :handover, legal = :legal WHERE id = :id";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':id' => $projectId,
                ':title' => $inputData['title'] ?? '',
                ':location' => $inputData['location'] ?? '',
                ':price' => $inputData['price'] ?? '',
                ':type' => $inputData['type'] ?? 'sale',
                ':statusText' => $inputData['statusText'] ?? '',
                ':area' => $inputData['area'] ?? '',
                ':bedrooms' => intval($inputData['bedrooms'] ?? 0),
                ':bathrooms' => intval($inputData['bathrooms'] ?? 0),
                ':tagline' => $inputData['tagline'] ?? '',
                ':image' => $inputData['image'] ?? '',
                ':description' => $inputData['description'] ?? '',
                ':amenities' => $inputData['amenities'] ?? '',
                ':handover' => $inputData['handover'] ?? '',
                ':legal' => $inputData['legal'] ?? ''
            ]);
            http_response_code(200);
            echo json_encode(["success" => true, "message" => "Cập nhật thành công!"], JSON_UNESCAPED_UNICODE);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Lỗi: " . $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        exit();
    }

    // DELETE: Xóa dự án
    if ($method === 'DELETE' && $projectId) {
        try {
            $stmt = $pdo->prepare("DELETE FROM projects WHERE id = :id");
            $stmt->execute([':id' => $projectId]);
            http_response_code(200);
            echo json_encode(["success" => true, "message" => "Xóa dự án thành công!"], JSON_UNESCAPED_UNICODE);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Lỗi: " . $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        exit();
    }
}



// =========================================
// ENDPOINT MỚI BỔ SUNG: LẤY DANH SÁCH KHÁCH ĐĂNG KÝ
// =========================================
if (preg_match('/\/api\/subscribers\/?$/', $request_uri) && $method === 'GET') {
    try {
        // Lấy đầy đủ tất cả các thông tin khách điền form (name, phone, email, project_interest, note)
        $stmt = $pdo->prepare("SELECT id, name, phone, email, project_interest, note FROM subscribers ORDER BY id DESC");
        $stmt->execute();
        $subscribers = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        http_response_code(200);
        echo json_encode($subscribers, JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Lỗi truy vấn Database: " . $e->getMessage()]);
    }
    exit();
}


// ==========================================
// ENDPOINT: ĐĂNG KÝ TƯ VẤN BĐS (/api/subscribe)
// ==========================================
if (preg_match('/\/api\/subscribe\/?$/', $request_uri) && $method === 'POST') {
    $name = trim($inputData['name'] ?? '');
    $phone = trim($inputData['phone'] ?? '');
    $email = trim($inputData['email'] ?? '');
    $project_interest = trim($inputData['projectInterest'] ?? 'Tất cả dự án');
    $note = trim($inputData['note'] ?? '');

    // Kiểm tra dữ liệu bắt buộc đầu vào
    if (empty($name) || empty($phone) || empty($email)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Vui lòng điền đầy đủ Họ tên, Số điện thoại và Email."], JSON_UNESCAPED_UNICODE);
        exit();
    }

    try {
        $sql = "INSERT INTO subscribers (name, phone, email, project_interest, note) 
                VALUES (:name, :phone, :email, :project_interest, :note)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':name' => $name,
            ':phone' => $phone,
            ':email' => $email,
            ':project_interest' => $project_interest,
            ':note' => $note
        ]);
        
        http_response_code(201);
        echo json_encode(["success" => true, "message" => "Đăng ký tư vấn thành công!"], JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Lỗi lưu dữ liệu: " . $e->getMessage()], JSON_UNESCAPED_UNICODE);
    }
    exit();
}


// =========================================
// ENDPOINT: LẤY DANH SÁCH KHÁCH ĐĂNG KÝ CHO ADMIN
// =========================================
if (preg_match('/\/api\/subscribers\/?$/', $request_uri) && $method === 'GET') {
    try {
        // Lấy toàn bộ các cột thông tin mới nhất xếp lên đầu
        $stmt = $pdo->prepare("SELECT id, name, phone, email, project_interest, note FROM subscribers ORDER BY id DESC");
        $stmt->execute();
        $subscribers = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        http_response_code(200);
        echo json_encode($subscribers, JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Lỗi truy vấn Database: " . $e->getMessage()]);
    }
    exit();
}



http_response_code(404);
echo json_encode(["success" => false, "message" => "Endpoint không hợp lệ."], JSON_UNESCAPED_UNICODE);
