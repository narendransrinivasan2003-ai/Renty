<?php
$host = "localhost";
$user = "root";   // XAMPP default
$pass = "";
$db   = "renty_db";

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    die("DB_CONNECTION_FAILED");
}
