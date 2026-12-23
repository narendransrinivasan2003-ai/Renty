<?php
header("Content-Type: application/json");
require_once "config.php";

// Enable errors while developing (REMOVE IN PRODUCTION)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Get & normalize email
$email = strtolower(trim($_POST['email'] ?? ''));

// Validate
if (empty($email)) {
    echo json_encode([
        "status" => false,
        "message" => "Email is required"
    ]);
    exit;
}

// Prepare DELETE query (SAFE)
$stmt = $conn->prepare(
    "DELETE FROM users WHERE LOWER(email) = ?"
);
$stmt->bind_param("s", $email);
$stmt->execute();

// Check result
if ($stmt->affected_rows > 0) {
    echo json_encode([
        "status" => true,
        "message" => "Account deleted successfully"
    ]);
} else {
    echo json_encode([
        "status" => false,
        "message" => "User not found"
    ]);
}

$stmt->close();
$conn->close();
