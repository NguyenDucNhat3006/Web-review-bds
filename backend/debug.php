<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$raw = file_get_contents("php://input");
$decoded = json_decode($raw, true);

echo json_encode([
    'raw_input_length' => strlen($raw),
    'raw_input_preview' => substr($raw, 0, 100),
    'decoded' => $decoded,
    'method' => $_SERVER['REQUEST_METHOD'],
    'content_type' => $_SERVER['CONTENT_TYPE'] ?? 'none',
    'get_data' => $_GET,
    'post_data' => $_POST
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
