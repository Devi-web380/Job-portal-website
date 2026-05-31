<?php
require __DIR__ . '/db.php';
$uid = requireLogin();
$b = body();

$fields = ['dob','gender','city','state','qualification','college','graduation_year','cgpa','linkedin_url','github_url','resume_url','about'];
$data = [];
foreach ($fields as $f) {
  $v = $b[$f] ?? null;
  $data[$f] = ($v === '' ? null : $v);
}

$stmt = $pdo->prepare("UPDATE candidates SET
  dob=?, gender=?, city=?, state=?, qualification=?, college=?,
  graduation_year=?, cgpa=?, linkedin_url=?, github_url=?, resume_url=?, about=?
  WHERE user_id=?");
$stmt->execute([
  $data['dob'], $data['gender'], $data['city'], $data['state'],
  $data['qualification'], $data['college'], $data['graduation_year'],
  $data['cgpa'], $data['linkedin_url'], $data['github_url'],
  $data['resume_url'], $data['about'], $uid
]);

// Skills (comma-separated)
if (!empty($b['skills'])) {
  $cand = $pdo->prepare('SELECT candidate_id FROM candidates WHERE user_id=?');
  $cand->execute([$uid]);
  $cid = (int)$cand->fetchColumn();
  if ($cid) {
    $pdo->prepare('DELETE FROM candidate_skills WHERE candidate_id=?')->execute([$cid]);
    $skills = array_filter(array_map('trim', explode(',', $b['skills'])));
    $ins = $pdo->prepare('INSERT IGNORE INTO skills (skill_name) VALUES (?)');
    $sel = $pdo->prepare('SELECT skill_id FROM skills WHERE skill_name=?');
    $link = $pdo->prepare('INSERT IGNORE INTO candidate_skills (candidate_id, skill_id) VALUES (?,?)');
    foreach ($skills as $s) {
      $ins->execute([$s]);
      $sel->execute([$s]);
      $sid = (int)$sel->fetchColumn();
      if ($sid) $link->execute([$cid, $sid]);
    }
  }
}
ok();
