<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
include_once 'config.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Invalid request method']);
        exit;
    }

    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }

    // ---------- Read form data ----------
    $name        = $_POST['name'] ?? '';
    $location    = $_POST['location'] ?? '';
    $price       = $_POST['price'] ?? '';
    $description = $_POST['description'] ?? '';
    $brandname   = $_POST['brandname'] ?? '';
    $type        = $_POST['type'] ?? '';
    $useremail   = $_POST['useremail'] ?? '';

    if (
        empty($name) || empty($location) || empty($price) ||
        empty($description) || empty($brandname) ||
        empty($type) || empty($useremail)
    ) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        exit;
    }

    // ---------- Image validation ----------
    if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Image file is required']);
        exit;
    }

    $allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    $mimeType = mime_content_type($_FILES['image']['tmp_name']);

    if (!in_array($mimeType, $allowedTypes)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid image type']);
        exit;
    }

    // ---------- Save image ----------
    $uploadDir = __DIR__ . "/image/";
    $originalName = basename($_FILES['image']['name']);
    $safeName = preg_replace("/[^a-zA-Z0-9_.-]/", "_", $originalName);
    $uniqueName = time() . "_" . $safeName;
    $fullPath = $uploadDir . $uniqueName;

    if (!move_uploaded_file($_FILES['image']['tmp_name'], $fullPath)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to upload image']);
        exit;
    }

    // ---------- Insert into DB ----------
    $stmt = $conn->prepare(
        "INSERT INTO product
        (name, location, price, description, brandname, type, image, useremail)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );

    if (!$stmt) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Prepare failed']);
        exit;
    }

    $stmt->bind_param(
        "ssssssss",
        $name,
        $location,
        $price,
        $description,
        $brandname,
        $type,
        $uniqueName,
        $useremail
    );

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Product added successfully',
            'product_id' => $stmt->insert_id
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database insert failed']);
    }

    $stmt->close();
    $conn->close();

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server error',
        'error' => $e->getMessage()
    ]);
}
