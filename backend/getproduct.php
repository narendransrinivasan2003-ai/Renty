<?php
header("Content-Type: application/json");
include_once "config.php";

$type = $_POST['type'] ?? '';   // from form-data

$sql = "SELECT * FROM product";
if (!empty($type)) {
    $sql .= " WHERE type='$type'";
}
$sql .= " ORDER BY id DESC";

$result = mysqli_query($conn, $sql);
$products = [];

while ($row = mysqli_fetch_assoc($result)) {
    $row['image_url'] = "http://localhost/renty_api/uploads/" . $row['image'];
    $products[] = $row;
}

echo json_encode([
    "success" => true,
    "data" => $products
]);
