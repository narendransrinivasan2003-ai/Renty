<?php
header("Content-Type: application/json");
include "config.php";

/*
 Expected FormData:
 - chatid
 - email
*/

// Check request method
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        "success" => false,
        "message" => "Invalid request method"
    ]);
    exit;
}

// Read FormData values
$chatid = isset($_POST['chatid']) ? trim($_POST['chatid']) : '';
$email  = isset($_POST['email']) ? trim($_POST['email']) : '';

// Validation
if ($chatid === '' || $email === '') {
    echo json_encode([
        "success" => false,
        "message" => "chatid and email are required"
    ]);
    exit;
}

// Insert using prepared statement (safe)
$stmt = $conn->prepare(
    "INSERT INTO chat (chatid, email) VALUES (?, ?)"
);

$stmt->bind_param("ss", $chatid, $email);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Chat details added successfully",
        "id" => $stmt->insert_id
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Insert failed",
        "error" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
