<?php
$inputData = json_decode(file_get_contents("php://input"), true);
var_dump($inputData);
var_dump($_POST);
var_dump($_SERVER['REQUEST_METHOD']);
var_dump($_SERVER['CONTENT_TYPE']);
