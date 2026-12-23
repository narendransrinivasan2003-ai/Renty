<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$host = "localhost";
$user = "root";   // XAMPP default
$pass = "";
$db   = "renty_db";

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    die("DB_CONNECTION_FAILED");
}
