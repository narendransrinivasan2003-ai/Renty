<?php
require_once "config.php";
header('Content-Type: application/json');

// Read form data
$email    = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

// Validate
if (empty($email) || empty($password)) {
    echo json_encode([
        "status" => false,
        "message" => "Email and password required"
    ]);
    exit;
}

// Check user by email (ADD chatid)
$query = mysqli_query(
    $conn,
    "SELECT id, full_name, email, phone_number, gender, chatid, password
     FROM users
     WHERE email = '$email'
     LIMIT 1"
);

if (mysqli_num_rows($query) === 0) {
    echo json_encode([
        "status" => false,
        "message" => "User not found"
    ]);
    exit;
}

$user = mysqli_fetch_assoc($query);

// Verify password
if (!password_verify($password, $user['password'])) {
    echo json_encode([
        "status" => false,
        "message" => "Invalid password"
    ]);
    exit;
}

// ✅ Login success (RETURN chatid)
echo json_encode([
    "status" => true,
    "message" => "Login successfully",
    "user" => [
        "id" => $user['id'],
        "full_name" => $user['full_name'],
        "email" => $user['email'],
        "phone_number" => $user['phone_number'],
        "gender" => $user['gender'],
        "chatid" => $user['chatid']   // ✅ ADDED
    ]
]);
