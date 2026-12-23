<?php
require_once "config.php";
header('Content-Type: application/json');

// Read form data
$fullName = $_POST['full_name'] ?? '';
$email    = $_POST['email'] ?? '';
$phone    = $_POST['phone_number'] ?? '';
$gender   = $_POST['gender'] ?? '';
$password = $_POST['password'] ?? '';
$chatid   = $_POST['chatid'] ?? '';   // ✅ NEW

// Validate
if (
    empty($fullName) ||
    empty($email) ||
    empty($phone) ||
    empty($gender) ||
    empty($password) ||
    empty($chatid)
) {
    echo json_encode([
        "status" => false,
        "message" => "All fields are required"
    ]);
    exit;
}

// Check email exists
$check = mysqli_query(
    $conn,
    "SELECT id FROM users WHERE email = '$email'"
);

if (mysqli_num_rows($check) > 0) {
    echo json_encode([
        "status" => false,
        "message" => "Email already exists"
    ]);
    exit;
}

// Hash password
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

// Insert user
$query = "
INSERT INTO users (full_name, email, phone_number, gender, chatid, password)
VALUES ('$fullName', '$email', '$phone', '$gender', '$chatid', '$hashedPassword')
";

if (mysqli_query($conn, $query)) {
    echo json_encode([
        "status" => true,
        "message" => "Registration successful"
    ]);
} else {
    echo json_encode([
        "status" => false,
        "message" => "Registration failed, please try again"
    ]);
}
