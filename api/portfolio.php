<?php
// Public read-only endpoint used by index.html
require __DIR__ . '/../config.php';

try {
    $pdo = db();
    ensure_service_icon_column($pdo);
    ensure_review_rating_column($pdo);
    ensure_profile_service_section_columns($pdo);
    ensure_project_media_tables($pdo);

    $folders = $pdo->query("SELECT f.id, f.name, f.created_at,
            p.id AS project_id, p.title AS project_title
        FROM project_folders f
        JOIN projects p ON p.id = f.project_id
        WHERE p.folder_id IS NULL
        ORDER BY p.sort_order, p.id, f.name, f.id")->fetchAll();

    $folderMedia = $pdo->prepare("SELECT id, media_type, original_name, title, description, tools, year, path, mime_type, file_size, created_at
        FROM project_media WHERE folder_id = ? ORDER BY created_at DESC, id DESC");
    $folderItems = $pdo->prepare("SELECT * FROM projects WHERE folder_id = ? ORDER BY sort_order, id");

    foreach ($folders as &$folder) {
        $folderMedia->execute([(int)$folder['id']]);
        $folder['media'] = $folderMedia->fetchAll();
        $folderItems->execute([(int)$folder['id']]);
        $folder['items'] = $folderItems->fetchAll();
    }
    unset($folder);

    json_out([
        'profile'      => $pdo->query('SELECT * FROM profile WHERE id = 1')->fetch() ?: new stdClass(),
        'education'    => $pdo->query('SELECT * FROM education ORDER BY sort_order, id')->fetchAll(),
        'skills'       => $pdo->query('SELECT * FROM skills ORDER BY sort_order, id')->fetchAll(),
        'projects'     => $pdo->query("SELECT * FROM projects p
            WHERE p.folder_id IS NOT NULL
            OR NOT EXISTS (SELECT 1 FROM project_folders f WHERE f.project_id = p.id)
            ORDER BY p.sort_order, p.id")->fetchAll(),
        'folders'      => $folders,
        'achievements' => $pdo->query('SELECT * FROM achievements ORDER BY sort_order, id')->fetchAll(),
        'experiences'  => $pdo->query('SELECT * FROM experiences ORDER BY sort_order, id')->fetchAll(),
    ]);
} catch (Throwable $e) {
    json_out(['error' => 'Database not available. Import database/portfolio.sql and check config.php.'], 500);
}
