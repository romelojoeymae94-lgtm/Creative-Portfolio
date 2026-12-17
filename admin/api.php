<?php
// Admin JSON API: list / save / delete / upload / password
require __DIR__ . '/auth.php';
if (!is_admin()) json_out(['error' => 'Not logged in'], 401);

function validate_media_upload(array $file, string $kind): array {
    if ($file['error'] !== UPLOAD_ERR_OK) {
        $uploadErrors = [
            UPLOAD_ERR_INI_SIZE => 'The file exceeds the server upload limit. Choose a smaller file.',
            UPLOAD_ERR_FORM_SIZE => 'The file exceeds the allowed upload size.',
            UPLOAD_ERR_PARTIAL => 'The file upload was interrupted. Try again.',
            UPLOAD_ERR_NO_FILE => 'Choose a file before uploading.',
            UPLOAD_ERR_NO_TMP_DIR => 'The server upload temporary folder is missing.',
            UPLOAD_ERR_CANT_WRITE => 'The server could not write the uploaded file.',
            UPLOAD_ERR_EXTENSION => 'A server extension stopped the file upload.',
        ];
        json_out(['error' => $uploadErrors[$file['error']] ?? 'The file could not be uploaded. Try again.'], 400);
    }

    if ($kind === 'image') {
        if ($file['size'] > 15 * 1024 * 1024) json_out(['error' => 'Image must be 15 MB or smaller.'], 400);
        $info = @getimagesize($file['tmp_name']);
        $ext = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_GIF => 'gif', IMAGETYPE_WEBP => 'webp'][$info[2] ?? 0] ?? null;
        if (!$ext) json_out(['error' => 'Only JPG, PNG, GIF or WEBP images are allowed.'], 400);
        return [$ext, $info['mime']];
    }

    if ($file['size'] > 35 * 1024 * 1024) json_out(['error' => 'Video must be 35 MB or smaller.'], 400);
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, ['mp4', 'mov', 'webm'], true)) {
        json_out(['error' => 'Only MP4, MOV, or WebM videos are allowed.'], 400);
    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    $validMimes = [
        'mp4' => ['video/mp4', 'application/mp4'],
        'mov' => ['video/quicktime', 'video/mp4'],
        'webm' => ['video/webm'],
    ];
    if (!in_array($mime, $validMimes[$ext], true)) {
        json_out(['error' => 'The selected file does not appear to be a valid video.'], 400);
    }
    return [$ext, $mime];
}

function folder_media_file(int $projectId, int $folderId, string $path): ?string {
    $pattern = '#^uploads/projects/' . $projectId . '/' . $folderId . '/([a-f0-9]{16}\.(?:jpg|png|gif|webp|mp4|mov|webm))$#i';
    if (!preg_match($pattern, $path, $match)) return null;
    return __DIR__ . '/../uploads/projects/' . $projectId . '/' . $folderId . '/' . $match[1];
}

function remove_folder_media_file(int $projectId, int $folderId, string $path): bool {
    $file = folder_media_file($projectId, $folderId, $path);
    return $file !== null && (!is_file($file) || @unlink($file));
}

function remove_project_item_media_file(int $projectId, ?int $folderId, string $path): bool {
    if ($folderId) {
        $file = folder_media_file($projectId, $folderId, $path);
        if ($file !== null) return !is_file($file) || @unlink($file);
    }
    if (!preg_match('#^uploads/([a-f0-9]{16}\.(?:jpg|png|gif|webp|mp4|mov|webm))$#i', $path, $match)) return true;
    $file = __DIR__ . '/../uploads/' . $match[1];
    return !is_file($file) || @unlink($file);
}

function remove_project_item_files(int $projectId, ?int $folderId, string $image, string $video): bool {
    foreach (array_unique(array_filter([$image, $video])) as $path) {
        if (!remove_project_item_media_file($projectId, $folderId, $path)) return false;
    }
    return true;
}

function remove_project_folder_files(PDO $pdo, int $projectId): bool {
    $st = $pdo->prepare('SELECT id FROM project_folders WHERE project_id = ?');
    $st->execute([$projectId]);
    $folderIds = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
    foreach ($folderIds as $folderId) {
        $st = $pdo->prepare('SELECT path FROM project_media WHERE folder_id = ?');
        $st->execute([$folderId]);
        foreach ($st->fetchAll() as $media) {
            if (!remove_folder_media_file($projectId, $folderId, $media['path'])) return false;
        }
        $st = $pdo->prepare('SELECT image, video FROM projects WHERE folder_id = ?');
        $st->execute([$folderId]);
        foreach ($st->fetchAll() as $item) {
            if (!remove_project_item_files($projectId, $folderId, (string)$item['image'], (string)$item['video'])) return false;
        }
    }
    foreach ($folderIds as $folderId) {
        @rmdir(__DIR__ . '/../uploads/projects/' . $projectId . '/' . $folderId);
    }
    @rmdir(__DIR__ . '/../uploads/projects/' . $projectId);
    return true;
}

// Whitelist of editable tables and their columns (prevents SQL injection via names)
const TABLES = [
    'education'    => ['level','school','course','years','details','sort_order'],
    'skills'       => ['category','name','level','sort_order'],
    'projects'     => ['title','tech','image','video','link','year','sort_order','folder_id'],
    'achievements' => ['title','issuer','date_awarded','type','description','icon','image','sort_order'],
    'experiences'  => ['role','organization','period','rating','description','sort_order'],
];
const PROFILE_COLS = ['full_name','title','tagline','bio','photo','email','phone','location','birthday','facebook','github','linkedin','resume_url','services_heading','services_subtitle'];

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$table  = $_GET['table'] ?? '';
$pdo    = db();

ensure_service_icon_column($pdo);
ensure_review_rating_column($pdo);
ensure_profile_service_section_columns($pdo);

if ($method === 'POST') {
    if (!hash_equals($_SESSION['csrf'] ?? '', $_SERVER['HTTP_X_CSRF'] ?? '')) json_out(['error' => 'Bad CSRF token'], 403);
}

try {
    if ($table === 'projects' || in_array($action, ['project_folders', 'folder_projects', 'create_project_folder', 'create_folder', 'rename_folder', 'delete_folder', 'upload_folder_media', 'upload_project_item_media', 'delete_folder_media', 'update_folder_media'], true)) {
        ensure_project_media_tables($pdo);
    }

    // ---------- GET ----------
    if ($method === 'GET') {
        if ($action === 'profile') json_out($pdo->query('SELECT * FROM profile WHERE id=1')->fetch() ?: new stdClass());
        if ($action === 'messages') json_out($pdo->query('SELECT * FROM messages ORDER BY id DESC')->fetchAll());
        if ($action === 'project_folders') {
            $projectId = (int)($_GET['project_id'] ?? 0);
            $st = $pdo->prepare('SELECT id, title FROM projects WHERE id = ? AND folder_id IS NULL');
            $st->execute([$projectId]);
            $project = $st->fetch();
            if (!$project) json_out(['error' => 'Project not found.'], 404);
            $st = $pdo->prepare('SELECT id, name, created_at FROM project_folders WHERE project_id = ? ORDER BY name, id');
            $st->execute([$projectId]);
            $folders = $st->fetchAll();
            $mediaQuery = $pdo->prepare('SELECT id, media_type, original_name, title, description, tools, year, path, mime_type, file_size, created_at FROM project_media WHERE folder_id = ? ORDER BY created_at DESC, id DESC');
            $itemCount = $pdo->prepare('SELECT COUNT(*) FROM projects WHERE folder_id = ?');
            foreach ($folders as &$folder) {
                $mediaQuery->execute([$folder['id']]);
                $folder['media'] = $mediaQuery->fetchAll();
                $itemCount->execute([$folder['id']]);
                $folder['items_count'] = (int)$itemCount->fetchColumn();
            }
            unset($folder);
            json_out(['project' => $project, 'folders' => $folders]);
        }
        if ($action === 'folder_projects') {
            $projectId = (int)($_GET['project_id'] ?? 0);
            $folderId = (int)($_GET['folder_id'] ?? 0);
            $st = $pdo->prepare('SELECT f.id, f.name, p.id AS project_id, p.title AS project_title
                FROM project_folders f JOIN projects p ON p.id = f.project_id
                WHERE f.id = ? AND f.project_id = ? AND p.folder_id IS NULL');
            $st->execute([$folderId, $projectId]);
            $folder = $st->fetch();
            if (!$folder) json_out(['error' => 'Folder not found in this project.'], 404);
            $st = $pdo->prepare('SELECT * FROM projects WHERE folder_id = ? ORDER BY sort_order, id');
            $st->execute([$folderId]);
            $projects = $st->fetchAll();
            $st = $pdo->prepare('SELECT id, media_type, original_name, title, description, tools, year, path, mime_type, file_size, created_at FROM project_media WHERE folder_id = ? ORDER BY created_at DESC, id DESC');
            $st->execute([$folderId]);
            json_out(['folder' => $folder, 'projects' => $projects, 'media' => $st->fetchAll()]);
        }
        if ($action === 'list' && isset(TABLES[$table])) {
            if ($table === 'projects') {
                json_out($pdo->query('SELECT * FROM projects WHERE folder_id IS NULL ORDER BY sort_order, id')->fetchAll());
            }
            json_out($pdo->query("SELECT * FROM `$table` ORDER BY sort_order, id")->fetchAll());
        }
        json_out(['error' => 'Unknown request'], 400);
    }

    if ($action === 'upload_project_item_media') {
        $kind = $_POST['kind'] ?? '';
        if (!in_array($kind, ['image', 'video'], true)) json_out(['error' => 'Choose whether this is an image or video.'], 400);
        $file = $_FILES['file'] ?? null;
        if (!$file) json_out(['error' => 'No file was received. Choose a file and try again.'], 400);
        [$ext, $mime] = validate_media_upload($file, $kind);
        $projectId = (int)($_POST['project_id'] ?? 0);
        $folderId = (int)($_POST['folder_id'] ?? 0);
        $st = $pdo->prepare('SELECT id FROM project_folders WHERE id = ? AND project_id = ?');
        $st->execute([$folderId, $projectId]);
        if (!$st->fetch()) json_out(['error' => 'The selected folder does not belong to this project.'], 404);
        $dir = __DIR__ . '/../uploads/projects/' . $projectId . '/' . $folderId;
        if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
            json_out(['error' => 'Could not create this folder’s upload directory. Check uploads permissions.'], 500);
        }
        $filename = bin2hex(random_bytes(8)) . '.' . $ext;
        $path = "uploads/projects/$projectId/$folderId/$filename";
        if (!move_uploaded_file($file['tmp_name'], __DIR__ . '/../' . $path)) {
            json_out(['error' => 'Could not save this file. Check uploads folder permissions.'], 500);
        }
        json_out(['path' => $path, 'media_type' => $kind, 'mime_type' => $mime]);
    }

    if ($action === 'upload_folder_media') {
        $kind = $_POST['kind'] ?? '';
        if (!in_array($kind, ['image', 'video'], true)) json_out(['error' => 'Choose whether this is an image or video.'], 400);
        $file = $_FILES['file'] ?? null;
        if (!$file) json_out(['error' => 'No file was received. Choose a file and try again.'], 400);
        [$ext, $mime] = validate_media_upload($file, $kind);
        $projectId = (int)($_POST['project_id'] ?? 0);
        $folderId = (int)($_POST['folder_id'] ?? 0);
        $st = $pdo->prepare('SELECT id FROM project_folders WHERE id = ? AND project_id = ?');
        $st->execute([$folderId, $projectId]);
        if (!$st->fetch()) json_out(['error' => 'The selected folder does not belong to this project.'], 404);

        $dir = __DIR__ . '/../uploads/projects/' . $projectId . '/' . $folderId;
        if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
            json_out(['error' => 'Could not create this folder’s upload directory. Check uploads permissions.'], 500);
        }
        $filename = bin2hex(random_bytes(8)) . '.' . $ext;
        $path = "uploads/projects/$projectId/$folderId/$filename";
        if (!move_uploaded_file($file['tmp_name'], __DIR__ . '/../' . $path)) {
            json_out(['error' => 'Could not save this file. Check uploads folder permissions.'], 500);
        }
        try {
            $title = mb_substr(trim((string)($_POST['title'] ?? '')), 0, 160);
            $description = mb_substr(trim((string)($_POST['description'] ?? '')), 0, 5000);
            $tools = mb_substr(trim((string)($_POST['tools'] ?? '')), 0, 255);
            $year = mb_substr(trim((string)($_POST['year'] ?? '')), 0, 40);
            $st = $pdo->prepare('INSERT INTO project_media (folder_id, media_type, original_name, title, description, tools, year, path, mime_type, file_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $st->execute([$folderId, $kind, mb_substr(basename($file['name']), 0, 255), $title, $description, $tools, $year, $path, $mime, $file['size']]);
        } catch (Throwable $e) {
            @unlink(__DIR__ . '/../' . $path);
            throw $e;
        }
        json_out(['media' => [
            'id' => (int)$pdo->lastInsertId(), 'media_type' => $kind, 'original_name' => basename($file['name']),
            'title' => $title, 'description' => $description, 'tools' => $tools, 'year' => $year,
            'path' => $path, 'mime_type' => $mime, 'file_size' => (int)$file['size'],
        ]]);
    }

    // ---------- UPLOAD ----------
    if ($action === 'upload') {
        $kind = $_POST['kind'] ?? 'image';
        $f = $_FILES['file'] ?? null;
        if (!in_array($kind, ['image', 'video', 'resume'], true)) json_out(['error' => 'Unsupported upload type.'], 400);
        if (!$f) json_out(['error' => 'No file was received. Choose a file and try again.'], 400);
        if ($kind === 'resume') {
            if ($f['size'] > 10 * 1024 * 1024) json_out(['error' => 'Resume must be 10 MB or smaller.'], 400);
            $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
            if ($ext !== 'pdf') json_out(['error' => 'Only PDF resumes are allowed.'], 400);
        } else {
            [$ext] = validate_media_upload($f, $kind);
        }
        $dir = __DIR__ . '/../uploads';
        if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
            json_out(['error' => 'The uploads folder could not be created. Check folder permissions.'], 500);
        }
        $name = bin2hex(random_bytes(8)) . '.' . $ext;
        if (!move_uploaded_file($f['tmp_name'], "$dir/$name")) {
            json_out(['error' => 'The server could not save the file. Check write permissions for the uploads folder.'], 500);
        }
        json_out(['path' => "uploads/$name"]);
    }

    // ---------- JSON body actions ----------
    $in = json_decode(file_get_contents('php://input'), true) ?: [];

    if ($action === 'create_project_folder') {
        $name = trim((string)($in['name'] ?? ''));
        if ($name === '' || mb_strlen($name) > 160) {
            json_out(['error' => 'Folder names must be between 1 and 160 characters.'], 422);
        }
        $pdo->beginTransaction();
        try {
            $st = $pdo->prepare('INSERT INTO projects (title) VALUES (?)');
            $st->execute([$name]);
            $projectId = (int)$pdo->lastInsertId();
            $st = $pdo->prepare('INSERT INTO project_folders (project_id, name) VALUES (?, ?)');
            $st->execute([$projectId, 'Media']);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
        json_out(['ok' => true, 'id' => $projectId]);
    }

    if ($action === 'create_folder' || $action === 'rename_folder') {
        $projectId = (int)($in['project_id'] ?? 0);
        $folderId = (int)($in['folder_id'] ?? 0);
        $name = trim((string)($in['name'] ?? ''));
        if ($name === '' || mb_strlen($name) > 120) {
            json_out(['error' => 'Folder names must be between 1 and 120 characters.'], 422);
        }
        $st = $pdo->prepare('SELECT id FROM projects WHERE id = ? AND folder_id IS NULL');
        $st->execute([$projectId]);
        if (!$st->fetch()) json_out(['error' => 'Project not found.'], 404);
        if ($action === 'rename_folder') {
            $st = $pdo->prepare('SELECT id FROM project_folders WHERE id = ? AND project_id = ?');
            $st->execute([$folderId, $projectId]);
            if (!$st->fetch()) json_out(['error' => 'Folder not found in this project.'], 404);
        }
        $st = $pdo->prepare('SELECT id FROM project_folders WHERE project_id = ? AND name = ? AND id <> ?');
        $st->execute([$projectId, $name, $action === 'rename_folder' ? $folderId : 0]);
        if ($st->fetch()) json_out(['error' => 'A folder with that name already exists in this project.'], 409);

        if ($action === 'create_folder') {
            $st = $pdo->prepare('INSERT INTO project_folders (project_id, name) VALUES (?, ?)');
            $st->execute([$projectId, $name]);
        } else {
            $st = $pdo->prepare('UPDATE project_folders SET name = ? WHERE id = ? AND project_id = ?');
            $st->execute([$name, $folderId, $projectId]);
        }
        json_out(['ok' => true]);
    }

    if ($action === 'delete_folder') {
        $projectId = (int)($in['project_id'] ?? 0);
        $folderId = (int)($in['folder_id'] ?? 0);
        $st = $pdo->prepare('SELECT id FROM project_folders WHERE id = ? AND project_id = ?');
        $st->execute([$folderId, $projectId]);
        if (!$st->fetch()) json_out(['error' => 'Folder not found in this project.'], 404);
        $st = $pdo->prepare('SELECT path FROM project_media WHERE folder_id = ?');
        $st->execute([$folderId]);
        foreach ($st->fetchAll() as $media) {
            if (!remove_folder_media_file($projectId, $folderId, $media['path'])) {
                json_out(['error' => 'Could not remove every file in this folder. Check uploads permissions and try again.'], 500);
            }
        }
        $st = $pdo->prepare('SELECT image, video FROM projects WHERE folder_id = ?');
        $st->execute([$folderId]);
        foreach ($st->fetchAll() as $projectItem) {
            if (!remove_project_item_files($projectId, $folderId, (string)$projectItem['image'], (string)$projectItem['video'])) {
                json_out(['error' => 'Could not remove a project media file. Check uploads permissions and try again.'], 500);
            }
        }
        $pdo->prepare('DELETE FROM projects WHERE folder_id = ?')->execute([$folderId]);
        $pdo->prepare('DELETE FROM project_folders WHERE id = ? AND project_id = ?')->execute([$folderId, $projectId]);
        @rmdir(__DIR__ . '/../uploads/projects/' . $projectId . '/' . $folderId);
        @rmdir(__DIR__ . '/../uploads/projects/' . $projectId);
        json_out(['ok' => true]);
    }

    if ($action === 'delete_folder_media') {
        $projectId = (int)($in['project_id'] ?? 0);
        $mediaId = (int)($in['media_id'] ?? 0);
        $st = $pdo->prepare('SELECT m.id, m.path, f.id AS folder_id FROM project_media m JOIN project_folders f ON f.id = m.folder_id WHERE m.id = ? AND f.project_id = ?');
        $st->execute([$mediaId, $projectId]);
        $media = $st->fetch();
        if (!$media) json_out(['error' => 'File not found in this project.'], 404);
        if (!remove_folder_media_file($projectId, (int)$media['folder_id'], $media['path'])) {
            json_out(['error' => 'Could not delete the file from uploads. Check folder permissions.'], 500);
        }
        $pdo->prepare('DELETE FROM project_media WHERE id = ?')->execute([$mediaId]);
        @rmdir(__DIR__ . '/../uploads/projects/' . $projectId . '/' . $media['folder_id']);
        @rmdir(__DIR__ . '/../uploads/projects/' . $projectId);
        json_out(['ok' => true]);
    }

    if ($action === 'update_folder_media') {
        $projectId = (int)($in['project_id'] ?? 0);
        $mediaId = (int)($in['media_id'] ?? 0);
        $st = $pdo->prepare('SELECT m.id FROM project_media m JOIN project_folders f ON f.id = m.folder_id WHERE m.id = ? AND f.project_id = ?');
        $st->execute([$mediaId, $projectId]);
        if (!$st->fetch()) json_out(['error' => 'File not found in this project.'], 404);
        $title = mb_substr(trim((string)($in['title'] ?? '')), 0, 160);
        $description = mb_substr(trim((string)($in['description'] ?? '')), 0, 5000);
        $tools = mb_substr(trim((string)($in['tools'] ?? '')), 0, 255);
        $year = mb_substr(trim((string)($in['year'] ?? '')), 0, 40);
        $pdo->prepare('UPDATE project_media SET title=?, description=?, tools=?, year=? WHERE id=?')
            ->execute([$title, $description, $tools, $year, $mediaId]);
        json_out(['ok' => true]);
    }

    if ($action === 'save_profile') {
        $sets = []; $vals = [];
        foreach (PROFILE_COLS as $c) { $sets[] = "`$c` = ?"; $vals[] = trim((string)($in[$c] ?? '')); }
        $pdo->prepare('UPDATE profile SET ' . implode(',', $sets) . ' WHERE id = 1')->execute($vals);
        json_out(['ok' => true]);
    }

    if ($action === 'save' && isset(TABLES[$table])) {
        $cols = TABLES[$table];
        $vals = [];
        foreach ($cols as $c) {
            $v = $in[$c] ?? '';
            $vals[$c] = in_array($c, ['sort_order','level','folder_id'], true) ? (int)$v : trim((string)$v);
        }
        $id = (int)($in['id'] ?? 0);
        $oldFolderId = null;
        $oldMediaProjectId = $id;
        $oldImage = '';
        $oldVideo = '';
        if ($table === 'projects') {
            $vals['folder_id'] = (int)($in['folder_id'] ?? 0) ?: null;
            if ($vals['folder_id'] !== null) {
                $st = $pdo->prepare('SELECT f.id FROM project_folders f JOIN projects p ON p.id = f.project_id
                    WHERE f.id = ? AND p.folder_id IS NULL');
                $st->execute([$vals['folder_id']]);
                if (!$st->fetch()) json_out(['error' => 'Choose a folder belonging to a top-level project.'], 422);
            }
        }
        if ($table === 'skills') $vals['level'] = max(0, min(100, $vals['level']));
        if ($table === 'experiences') $vals['rating'] = max(1, min(5, (int)($vals['rating'] ?? 5)));
        if ($table === 'achievements' && !in_array($vals['type'], ['Achievement','Certificate','Award'], true)) $vals['type'] = 'Achievement';

        if ($id > 0) {
            if ($table === 'projects') {
                $st = $pdo->prepare('SELECT image, video, folder_id FROM projects WHERE id = ?');
                $st->execute([$id]);
                $old = $st->fetch();
                if ($old) {
                    $oldImage = (string)$old['image'];
                    $oldVideo = (string)$old['video'];
                    $oldFolderId = $old['folder_id'] === null ? null : (int)$old['folder_id'];
                    if ($oldFolderId !== null) {
                        $st = $pdo->prepare('SELECT project_id FROM project_folders WHERE id = ?');
                        $st->execute([$oldFolderId]);
                        $oldMediaProjectId = (int)$st->fetchColumn();
                    } else {
                        $oldMediaProjectId = $id;
                    }
                }
            }
            $set = implode(',', array_map(fn($c) => "`$c` = ?", $cols));
            $pdo->prepare("UPDATE `$table` SET $set WHERE id = ?")->execute([...array_values($vals), $id]);
        } else {
            $names = implode(',', array_map(fn($c) => "`$c`", $cols));
            $marks = implode(',', array_fill(0, count($cols), '?'));
            $pdo->prepare("INSERT INTO `$table` ($names) VALUES ($marks)")->execute(array_values($vals));
        }
        $warning = null;
        if ($table === 'projects') {
            $removed = true;
            if ($oldImage !== '' && $oldImage !== $vals['image']) $removed = remove_project_item_media_file($oldMediaProjectId, $oldFolderId, $oldImage) && $removed;
            if ($oldVideo !== '' && $oldVideo !== $vals['video']) $removed = remove_project_item_media_file($oldMediaProjectId, $oldFolderId, $oldVideo) && $removed;
            if (!$removed) $warning = 'Project saved, but a replaced media file could not be removed from uploads.';
        }
        json_out(['ok' => true, 'warning' => $warning]);
    }

    if ($action === 'delete') {
        $id = (int)($in['id'] ?? 0);
        if ($table === 'messages') { $pdo->prepare('DELETE FROM messages WHERE id = ?')->execute([$id]); json_out(['ok' => true]); }
        if (isset(TABLES[$table])) {
            $oldImage = '';
            $oldVideo = '';
            $folderId = null;
            if ($table === 'projects') {
                $st = $pdo->prepare('SELECT image, video, folder_id FROM projects WHERE id = ?');
                $st->execute([$id]);
                $project = $st->fetch();
                if ($project) {
                    $oldImage = (string)$project['image'];
                    $oldVideo = (string)$project['video'];
                    $folderId = $project['folder_id'] === null ? null : (int)$project['folder_id'];
                }
                if ($folderId !== null) {
                    $st = $pdo->prepare('SELECT project_id FROM project_folders WHERE id = ?');
                    $st->execute([$folderId]);
                    $mediaProjectId = (int)$st->fetchColumn();
                    if (!remove_project_item_files($mediaProjectId, $folderId, $oldImage, $oldVideo)) {
                        json_out(['error' => 'Could not remove this project’s media files. Check uploads permissions and try again.'], 500);
                    }
                    @rmdir(__DIR__ . '/../uploads/projects/' . $mediaProjectId . '/' . $folderId);
                    @rmdir(__DIR__ . '/../uploads/projects/' . $mediaProjectId);
                } else {
                    if (!remove_project_folder_files($pdo, $id)) {
                        json_out(['error' => 'Could not remove all project media files. Check uploads permissions and try again.'], 500);
                    }
                    $pdo->prepare('DELETE FROM projects WHERE folder_id IN (SELECT id FROM project_folders WHERE project_id = ?)')->execute([$id]);
                    $pdo->prepare('DELETE FROM project_folders WHERE project_id = ?')->execute([$id]);
                }
            }
            $pdo->prepare("DELETE FROM `$table` WHERE id = ?")->execute([$id]);
            $warning = $table === 'projects' && $folderId === null && !remove_project_item_files($id, null, $oldImage, $oldVideo)
                ? 'Project deleted, but a media file could not be removed from uploads.'
                : null;
            json_out(['ok' => true, 'warning' => $warning]);
        }
    }

    if ($action === 'password') {
        $new = (string)($in['new'] ?? '');
        if (strlen($new) < 6) json_out(['error' => 'New password must be at least 6 characters.'], 422);
        $st = $pdo->prepare('SELECT password_hash FROM admins WHERE id = ?');
        $st->execute([$_SESSION['admin_id']]);
        $row = $st->fetch();
        if (!$row || !password_verify((string)($in['current'] ?? ''), $row['password_hash'])) json_out(['error' => 'Current password is wrong.'], 422);
        $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $_SESSION['admin_id']]);
        json_out(['ok' => true]);
    }

    json_out(['error' => 'Unknown request'], 400);
} catch (Throwable $e) {
    json_out(['error' => 'Server error: ' . $e->getMessage()], 500);
}
