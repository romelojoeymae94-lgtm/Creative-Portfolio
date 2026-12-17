<?php
require __DIR__ . '/auth.php';
require_admin();
?><!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Portfolio Admin</title>
<link rel="stylesheet" href="admin.css?v=20261214-admin-content-centered-v1">
<link rel="stylesheet" href="../css/ambient.css?v=20261214-pink-lava-v1">
<link rel="stylesheet" href="../css/cursor.css?v=20261216-shared-cursor-v1">
</head><body class="ambient-page">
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
<div class="admin-preloader" aria-label="Loading admin panel"><div>JM</div></div>
<div class="layout">
  <aside>
    <div class="sidebar-brand">
      <svg class="sidebar-crown" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M7 14l10 8 7-13 7 13 10-8-4 21H11Z" fill="#ff8fa3"/>
        <path d="M11 35h26" fill="none" stroke="#ff8fa3" stroke-width="3" stroke-linecap="round"/>
        <circle cx="7" cy="14" r="3" fill="#ffb6c1"/>
        <circle cx="24" cy="9" r="3" fill="#ffe6eb"/>
        <circle cx="41" cy="14" r="3" fill="#ffb6c1"/>
      </svg>
      <h2>Portfolio<br>Admin</h2>
    </div>
    <nav id="tabs"></nav>
    <div class="side-foot">
      <p class="sidebar-motto">Manage<br><em>Your Portfolio</em></p>
      <a class="logout-link" href="logout.php"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9"/></svg><span>Log out</span></a>
    </div>
  </aside>
  <main>
    <div class="admin-workspace">
      <div class="admin-content">
        <header class="admin-header">
          <div class="admin-header-title">
            <span class="admin-title-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/></svg></span>
            <div><h1 id="title"></h1><p>Manage your personal information</p></div>
          </div>
          <div class="admin-header-actions">
            <a class="admin-view-site" href="../index.html" target="_blank" rel="noopener">View site</a>
            <button class="admin-icon-button" type="button" aria-label="Notifications">●<span aria-hidden="true"></span></button>
            <span class="admin-avatar" aria-hidden="true">JM</span>
            <button class="btn" id="addBtn">+ Add new</button>
          </div>
        </header>
        <div id="content"></div>
      </div>
    </div>
  </main>
</div>

<dialog id="dlg"><form method="dialog" id="dlgForm"></form></dialog>
<div id="toast" role="status"></div>

<script>window.CSRF = <?= json_encode(csrf()) ?>;</script>
<script src="admin.js?v=20261213-pdf-resume-v1"></script>
<script src="../js/cursor.js?v=20261216-shared-cursor-v1"></script>
</body></html>
