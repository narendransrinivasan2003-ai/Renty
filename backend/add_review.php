<?php
require_once "config.php";
header('Content-Type: application/json');

$user_id  = isset($_POST['user_id']) ? (int)$_POST['user_id'] : 0;
$email    = isset($_POST['email']) ? trim($_POST['email']) : '';
$reviewer_email = isset($_POST['reviewer_email']) ? trim($_POST['reviewer_email']) : '';
$rating   = isset($_POST['rating']) ? (int)$_POST['rating'] : 0;
$feedback = isset($_POST['feedback']) ? trim($_POST['feedback']) : '';

if ($user_id <= 0) {
    $lookupEmail = $reviewer_email !== '' ? $reviewer_email : $email;
    if ($lookupEmail !== '') {
        $uStmt = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
        if ($uStmt) {
            $uStmt->bind_param("s", $lookupEmail);
            $uStmt->execute();
            $uRes = $uStmt->get_result();
            if ($uRow = $uRes->fetch_assoc()) {
                $user_id = (int)$uRow['id'];
            }
            $uStmt->close();
        }
    }
}

if ($user_id <= 0 || $email === '' || $rating < 1 || $rating > 5 || $feedback === '') {
    echo json_encode([
        "status" => false,
        "message" => "Valid user_id, email, rating (1-5), and feedback are required"
    ]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO reviews (user_id, email, rating, feedback) VALUES (?, ?, ?, ?)");
if (!$stmt) {
    echo json_encode([
        "status" => false,
        "message" => "Failed to prepare review insert"
    ]);
    exit;
}

$stmt->bind_param("isis", $user_id, $email, $rating, $feedback);

if ($stmt->execute()) {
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

$stmt->close();
$conn->close();
?>
