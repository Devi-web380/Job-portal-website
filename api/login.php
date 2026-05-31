<?php
require __DIR__ . '/db.php';
$b = body();
$email = trim(strtolower($b['email'] ?? ''));
$pass  = $b['password'] ?? '';
if (!$email || !$pass) fail('Email and password required.');

$stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? AND is_active = 1');
$stmt->execute([$email]);
$user = $stmt->fetch();
if (!$user || !password_verify($pass, $user['password_hash'])) fail('Invalid credentials.', 401);

$_SESSION['user_id'] = (int)$user['user_id'];
$_SESSION['full_name'] = $user['full_name'];
ok(['user' => ['id' => (int)$user['user_id'], 'full_name' => $user['full_name'], 'email' => $user['email']]]);
