<?php
require_once "config.php";
header('Content-Type: application/json');

// Read form data
$user_id  = $_POST['user_id'] ?? '';
$email    = $_POST['email'] ?? '';
$rating   = $_POST['rating'] ?? '';
$feedback = $_POST['feedback'] ?? '';

// Validate
if (empty($user_id) || empty($email) || empty($rating) || empty($feedback)) {
    echo json_encode([
        "status" => false,
        "message" => "All fields are required"
    ]);
    exit;
}

// Validate rating range (1–5)
if ($rating < 1 || $rating > 5) {
    echo json_encode([
        "status" => false,
        "message" => "Rating must be between 1 and 5"
    ]);
    exit;
}

// Insert review
$query = "
INSERT INTO reviews (user_id, email, rating, feedback)
VALUES ('$user_id', '$email', '$rating', '$feedback')
";

if (mysqli_query($conn, $query)) {
    echo json_encode([
        "status" => true,
        "message" => "Review submitted successfully"
    ]);
} else {
    echo json_encode([
        "status" => false,
        "message" => "Failed to submit review"
    ]);
}
