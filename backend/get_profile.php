<?php
require_once "config.php";

$email = $_POST['email'] ?? '';

if (empty($email)) {
    echo "EMAIL_REQUIRED";
    exit;
}

$result = mysqli_query(
    $conn,
    "SELECT full_name, email FROM users WHERE email='$email'"
);

if (mysqli_num_rows($result) == 0) {
    echo "USER_NOT_FOUND";
    exit;
}

$row = mysqli_fetch_assoc($result);

// Plain text response
echo $row['full_name'] . "|" . $row['email'];
