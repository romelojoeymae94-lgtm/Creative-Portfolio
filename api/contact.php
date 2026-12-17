<?php
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_out(['error' => 'POST only'], 405);

$in = json_decode(file_get_contents('php://input'), true) ?: [];
$name    = trim($in['name'] ?? '');
$email   = trim($in['email'] ?? '');
$subject = trim($in['subject'] ?? '');
$message = trim($in['message'] ?? '');

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_out(['error' => 'Please fill in your name, a valid email, and a message.'], 422);
}

try {
    $st = db()->prepare('INSERT INTO messages (name, email, subject, message) VALUES (?,?,?,?)');
    $st->execute([mb_substr($name, 0, 100), mb_substr($email, 0, 120), mb_substr($subject, 0, 160), mb_substr($message, 0, 5000)]);
    json_out(['ok' => true]);
} catch (Throwable $e) {
    json_out(['error' => 'Could not save your message right now.'], 500);
}
