<?php
require __DIR__ . '/db.php';
$uid = requireLogin();
$b = body();
$job_id = (int)($b['job_id'] ?? 0);
$cover  = trim($b['cover_letter'] ?? '');
if (!$job_id) fail('Missing job_id.');

// Ensure candidate row exists
$cand = $pdo->prepare('SELECT candidate_id FROM candidates WHERE user_id=?');
$cand->execute([$uid]);
$cid = (int)$cand->fetchColumn();
if (!$cid) {
  $pdo->prepare('INSERT INTO candidates (user_id) VALUES (?)')->execute([$uid]);
  $cid = (int)$pdo->lastInsertId();
}

// Job must exist
$jcheck = $pdo->prepare('SELECT job_id FROM jobs WHERE job_id=?');
$jcheck->execute([$job_id]);
if (!$jcheck->fetchColumn()) fail('Job not found.');

try {
  $stmt = $pdo->prepare('INSERT INTO applications (job_id, candidate_id, cover_letter) VALUES (?,?,?)');
  $stmt->execute([$job_id, $cid, $cover]);
} catch (PDOException $e) {
  if ($e->errorInfo[1] == 1062) fail('You have already applied to this job.');
  fail('Could not save application: ' . $e->getMessage(), 500);
}
ok(['application_id' => (int)$pdo->lastInsertId()]);
