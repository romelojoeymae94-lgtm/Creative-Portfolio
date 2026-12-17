<?php
require __DIR__ . '/auth.php';
if (is_admin()) { header('Location: index.php'); exit; }

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $st = db()->prepare('SELECT * FROM admins WHERE username = ?');
        $st->execute([trim($_POST['username'] ?? '')]);
        $u = $st->fetch();
        if ($u && password_verify($_POST['password'] ?? '', $u['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['admin_id'] = $u['id'];
            header('Location: index.php'); exit;
        }
        $error = 'Wrong username or password.';
    } catch (Throwable $e) {
        $error = 'Database error. Did you import database/portfolio.sql and check config.php?';
    }
}
?><!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Admin Login</title>
<link rel="stylesheet" href="admin.css?v=20261214-login-illustration-removed-v1">
<link rel="stylesheet" href="../css/ambient.css?v=20261214-pink-lava-v1">
<link rel="stylesheet" href="../css/cursor.css?v=20261216-shared-cursor-v1">
</head><body class="login-page ambient-page">
<div class="ambient-background" aria-hidden="true">
  <svg class="ambient-lava-filters" focusable="false">
    <defs>
      <filter id="pinkLavaGoo" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="soft-blobs"/>
        <feColorMatrix in="soft-blobs" mode="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 8 -3"/>
      </filter>
    </defs>
  </svg>
  <div class="pink-lava">
    <span class="pink-lava-blob lava-one"></span>
    <span class="pink-lava-blob lava-two"></span>
    <span class="pink-lava-blob lava-three"></span>
  </div>
</div>
<div class="admin-preloader" aria-label="Loading admin login"><div>JM</div></div>
<div class="login-split">
  <aside class="login-visual" aria-label="Joey Mae Romelo portfolio">
    <div class="login-visual-copy">
      <p class="login-welcome">Welcome Back!</p>
      <p class="login-tagline">Dream <span>•</span> Learn <span>•</span> Achieve <b>♥</b></p>
    </div>
  </aside>
  <main class="login-form-side">
    <form method="post" class="login-box">
      <div class="login-box-head">
        <span class="login-user-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/></svg></span>
        <h1>Admin <span>Login</span></h1>
        <p>Access your account to continue</p>
      </div>
      <?php if ($error): ?><p class="err"><?= htmlspecialchars($error) ?></p><?php endif; ?>
      <label class="floating-field login-field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/></svg>
        <input name="username" required autofocus placeholder=" "><span>Username</span>
      </label>
      <label class="floating-field login-field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
        <input name="password" type="password" required placeholder=" "><span>Password</span>
        <button class="password-toggle" type="button" aria-label="Show password" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/>
            <circle cx="12" cy="12" r="2.5"/>
            <path class="password-toggle-slash" d="M4 4l16 16"/>
          </svg>
        </button>
      </label>
      <button class="btn" type="submit"><span>Log In</span><span aria-hidden="true">→</span></button>
      <div class="login-divider"><span>OR</span></div>
      <a class="login-back" href="../index.html"><span aria-hidden="true">⌂</span> ← Back to portfolio</a>
    </form>
  </main>
</div>
<script>
  const passwordToggle = document.querySelector('.password-toggle');
  const passwordInput = document.querySelector('input[name="password"]');
  passwordToggle.addEventListener('click', () => {
    const showing = passwordInput.type === 'text';
    passwordInput.type = showing ? 'password' : 'text';
    passwordToggle.classList.toggle('is-visible', !showing);
    passwordToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    passwordToggle.setAttribute('aria-pressed', String(!showing));
  });
</script>
<script src="../js/cursor.js?v=20261216-shared-cursor-v1"></script>
</body></html>
