<?php
require_once "config.php";
header('Content-Type: application/json');

$useremail = $_POST['useremail'] ?? '';

if (empty($useremail)) {
    echo json_encode([
        "status" => false,
        "message" => "User email is required",
        "data" => []
    ]);
    exit;
}

$sql = "
SELECT 
    id,
    name,
    location,
    price,
    description,
    brandname,
    type,
    image,
    status,
    useremail
FROM product
WHERE useremail = '$useremail'
";

$query = mysqli_query($conn, $sql);

if (!$query) {
    echo json_encode([
        "status" => false,
        "message" => mysqli_error($conn),
        "data" => []
    ]);
    exit;
}

$data = [];
while ($row = mysqli_fetch_assoc($query)) {
    $data[] = $row;
}

echo json_encode([
    "status" => count($data) > 0,
    "message" => count($data) > 0 ? "Data fetched successfully" : "No records found",
    "data" => $data
]);
