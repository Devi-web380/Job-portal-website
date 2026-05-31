<?php
require __DIR__ . '/db.php';
if (empty($_SESSION['user_id'])) { echo json_encode(['ok'=>true,'user'=>null]); exit; }
$stmt = $pdo->prepare('SELECT user_id AS id, full_name, email FROM users WHERE user_id = ?');
$stmt->execute([$_SESSION['user_id']]);
ok(['user' => $stmt->fetch() ?: null]);
