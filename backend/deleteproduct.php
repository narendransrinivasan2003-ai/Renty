<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
include_once 'config.php';

try {

    // ---------- Allow only POST ----------
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid request method'
        ]);
        exit;
    }

    // ---------- DB connection ----------
    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database connection failed'
        ]);
        exit;
    }

    // ---------- Read FORM-DATA ----------
    $id = $_POST['id'] ?? '';

    if (empty($id)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Product id is required'
        ]);
        exit;
    }

    // ---------- Get image name ----------
    $imgStmt = $conn->prepare(
        "SELECT image FROM product WHERE id = ?"
    );
    $imgStmt->bind_param("i", $id);
    $imgStmt->execute();
    $imgStmt->bind_result($imageName);
    $imgStmt->fetch();
    $imgStmt->close();

    if (!$imageName) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Product not found'
        ]);
        exit;
    }

    // ---------- Delete DB record ----------
    $stmt = $conn->prepare(
        "DELETE FROM product WHERE id = ?"
    );
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {

        // ---------- Delete image file ----------
        $imagePath = __DIR__ . "/image/" . $imageName;
        if (file_exists($imagePath)) {
            unlink($imagePath);
        }

        echo json_encode([
            'success' => true,
            'message' => 'Product deleted successfully'
        ]);

    } else {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to delete product'
        ]);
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
