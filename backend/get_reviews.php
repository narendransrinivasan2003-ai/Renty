<?php
require_once "config.php";
header("Content-Type: application/json");

$email = isset($_GET['email']) ? trim($_GET['email']) : '';

if ($email !== '') {
    $stmt = $conn->prepare(
        "SELECT r.id, r.user_id, r.email, COALESCE(NULLIF(u.full_name, ''), r.email) AS author, COALESCE(NULLIF(u.gender, ''), 'Male') AS gender, r.rating, r.feedback, r.created_at
         FROM reviews r
         LEFT JOIN users u ON u.id = r.user_id
         WHERE r.email = ?
         ORDER BY r.id DESC"
    );
    if (!$stmt) {
        echo json_encode(["status" => false, "message" => "Query prepare failed", "reviews" => []]);
        exit;
    }
    $stmt->bind_param("s", $email);
} else {
    $stmt = $conn->prepare(
        "SELECT r.id, r.user_id, r.email, COALESCE(NULLIF(u.full_name, ''), r.email) AS author, COALESCE(NULLIF(u.gender, ''), 'Male') AS gender, r.rating, r.feedback, r.created_at
         FROM reviews r
         LEFT JOIN users u ON u.id = r.user_id
         ORDER BY r.id DESC"
    );
    if (!$stmt) {
        echo json_encode(["status" => false, "message" => "Query prepare failed", "reviews" => []]);
        exit;
    }
}

$stmt->execute();
$result = $stmt->get_result();

$reviews = [];
$sum = 0;
while ($row = $result->fetch_assoc()) {
    $rating = (float)$row['rating'];
    $sum += $rating;
    $reviews[] = [
        "id" => (int)$row['id'],
        "user_id" => (int)$row['user_id'],
        "email" => $row['email'],
        "author" => $row['author'],
        "gender" => $row['gender'],
        "rating" => $rating,
        "feedback" => $row['feedback'],
        "created_at" => $row['created_at']
    ];
}

$count = count($reviews);
$avg = $count > 0 ? round($sum / $count, 1) : 0.0;

$stmt->close();
$conn->close();

echo json_encode([
    "status" => true,
    "count" => $count,
    "average_rating" => $avg,
    "reviews" => $reviews
]);
?>
