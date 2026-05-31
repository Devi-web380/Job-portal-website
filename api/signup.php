<?php
require __DIR__ . '/db.php';
$b = body();
$name  = trim($b['full_name'] ?? '');
$email = trim(strtolower($b['email'] ?? ''));
$pass  = $b['password'] ?? '';
$phone = trim($b['phone'] ?? '');

if (!$name || !$email || !$pass) fail('Name, email and password are required.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Invalid email.');
if (strlen($pass) < 6) fail('Password must be at least 6 characters.');

$exists = $pdo->prepare('SELECT user_id FROM users WHERE email = ?');
$exists->execute([$email]);
if ($exists->fetch()) fail('Email already registered.');

$hash = password_hash($pass, PASSWORD_BCRYPT);
$stmt = $pdo->prepare('INSERT INTO users (full_name,email,password_hash,phone,role) VALUES (?,?,?,?,"candidate")');
$stmt->execute([$name, $email, $hash, $phone]);
$uid = (int)$pdo->lastInsertId();

// Auto-create empty candidate profile
$pdo->prepare('INSERT INTO candidates (user_id) VALUES (?)')->execute([$uid]);

$_SESSION['user_id'] = $uid;
$_SESSION['full_name'] = $name;
ok(['user' => ['id' => $uid, 'full_name' => $name, 'email' => $email]]);
