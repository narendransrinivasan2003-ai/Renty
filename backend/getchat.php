<?php
header("Content-Type: application/json");
include "config.php";

// Allow only GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    echo json_encode([
        "status" => false,
        "message" => "Invalid request method",
        "data" => null
    ]);
    exit;
}

// Email is required
if (!isset($_GET['email']) || trim($_GET['email']) === '') {
    echo json_encode([
        "status" => false,
        "message" => "email parameter is required",
        "data" => null
    ]);
    exit;
}

$email = trim($_GET['email']);

$stmt = $conn->prepare(
    "SELECT id, chatid, email 
     FROM chat 
     WHERE email = ? 
     ORDER BY id DESC 
     LIMIT 1"
);

if (!$stmt) {
    echo json_encode([
        "status" => false,
        "message" => "Query prepare failed",
        "data" => null
    ]);
    exit;
}

$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();
$row = $result->fetch_assoc();

$stmt->close();
$conn->close();

if (!$row) {
    echo json_encode([
        "status" => false,
        "message" => "No chats found",
        "data" => null
    ]);
} else {
    echo json_encode([
        "status" => true,
        "message" => "Last chat fetched successfully",
        "data" => $row
    ]);
}
?>
