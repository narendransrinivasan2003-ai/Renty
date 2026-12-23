<?php
require_once "config.php";
header('Content-Type: application/json');

// Read form data
$email  = $_POST['email'] ?? '';
$chatid = $_POST['chatid'] ?? '';

// Validate
if (empty($email) || empty($chatid)) {
    echo json_encode([
        "status" => false,
        "message" => "Email and chatid are required"
    ]);
    exit;
}

// Check if user exists
$check = mysqli_query(
    $conn,
    "SELECT id FROM users WHERE email = '$email' LIMIT 1"
);

if (mysqli_num_rows($check) === 0) {
    echo json_encode([
        "status" => false,
        "message" => "User not found"
    ]);
    exit;
}

// Update chatid
$update = mysqli_query(
    $conn,
    "UPDATE users SET chatid = '$chatid' WHERE email = '$email'"
);

if ($update) {
    echo json_encode([
        "status" => true,
        "message" => "Chat ID updated successfully"
    ]);
} else {
    echo json_encode([
        "status" => false,
        "message" => "Failed to update Chat ID"
    ]);
}
