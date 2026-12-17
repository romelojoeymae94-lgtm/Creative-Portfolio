<?php
// ========= DATABASE SETTINGS (edit if needed) =========
// XAMPP / WAMP / Laragon defaults shown below.
const DB_HOST = 'localhost';
const DB_NAME = 'digital_portfolio';
const DB_USER = 'root';
const DB_PASS = '';          // XAMPP default is empty

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER, DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
        );
    }
    return $pdo;
}

function ensure_project_video_column(PDO $pdo): void {
    $column = $pdo->query("SHOW COLUMNS FROM projects LIKE 'video'")->fetch();
    if (!$column) {
        $pdo->exec('ALTER TABLE projects ADD COLUMN video VARCHAR(255) NULL AFTER image');
    }
}

function ensure_service_icon_column(PDO $pdo): void {
    $column = $pdo->query("SHOW COLUMNS FROM achievements LIKE 'icon'")->fetch();
    if (!$column) {
        $pdo->exec("ALTER TABLE achievements ADD COLUMN icon VARCHAR(30) DEFAULT 'code' AFTER description");
    }

}

function ensure_profile_service_section_columns(PDO $pdo): void {
    $heading = $pdo->query("SHOW COLUMNS FROM profile LIKE 'services_heading'")->fetch();
    if (!$heading) {
        $pdo->exec("ALTER TABLE profile ADD COLUMN services_heading VARCHAR(160) NOT NULL DEFAULT 'How I can help' AFTER resume_url");
    }
    $subtitle = $pdo->query("SHOW COLUMNS FROM profile LIKE 'services_subtitle'")->fetch();
    if (!$subtitle) {
        $pdo->exec("ALTER TABLE profile ADD COLUMN services_subtitle VARCHAR(255) NOT NULL DEFAULT 'Ways we can work together on your next idea.' AFTER services_heading");
    }
}

function ensure_review_rating_column(PDO $pdo): void {
    $column = $pdo->query("SHOW COLUMNS FROM experiences LIKE 'rating'")->fetch();
    if (!$column) {
        $pdo->exec("ALTER TABLE experiences ADD COLUMN rating TINYINT UNSIGNED NOT NULL DEFAULT 5 AFTER period");
    }
}

function ensure_project_media_tables(PDO $pdo): void {
    ensure_project_video_column($pdo);
    $pdo->exec("CREATE TABLE IF NOT EXISTS project_folders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        project_id INT NOT NULL,
        name VARCHAR(120) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_project_folder (project_id, name),
        CONSTRAINT fk_project_folders_project FOREIGN KEY (project_id)
            REFERENCES projects(id) ON DELETE CASCADE
    ) ENGINE=InnoDB");
    $folderColumn = $pdo->query("SHOW COLUMNS FROM projects LIKE 'folder_id'")->fetch();
    if (!$folderColumn) {
        $pdo->exec('ALTER TABLE projects ADD COLUMN folder_id INT NULL AFTER sort_order');
    }
    $folderIndex = $pdo->query("SHOW INDEX FROM projects WHERE Key_name = 'idx_projects_folder_id'")->fetch();
    if (!$folderIndex) {
        $pdo->exec('CREATE INDEX idx_projects_folder_id ON projects (folder_id)');
    }
    $folderForeignKey = $pdo->query("SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'projects'
        AND COLUMN_NAME = 'folder_id' AND REFERENCED_TABLE_NAME = 'project_folders'")->fetch();
    if (!$folderForeignKey) {
        $pdo->exec('ALTER TABLE projects ADD CONSTRAINT fk_projects_folder
            FOREIGN KEY (folder_id) REFERENCES project_folders(id) ON DELETE RESTRICT');
    }
    $pdo->exec("CREATE TABLE IF NOT EXISTS project_media (
        id INT AUTO_INCREMENT PRIMARY KEY,
        folder_id INT NOT NULL,
        media_type ENUM('image','video') NOT NULL,
        original_name VARCHAR(255) NOT NULL,
        path VARCHAR(255) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        file_size INT UNSIGNED NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_project_media_folder FOREIGN KEY (folder_id)
            REFERENCES project_folders(id) ON DELETE CASCADE,
        INDEX idx_project_media_folder_created (folder_id, created_at, id)
    ) ENGINE=InnoDB");
    $mediaColumns = [
        'title' => "VARCHAR(160) NOT NULL DEFAULT '' AFTER original_name",
        'description' => "TEXT NULL AFTER title",
        'tools' => "VARCHAR(255) NOT NULL DEFAULT '' AFTER description",
        'year' => "VARCHAR(40) NOT NULL DEFAULT '' AFTER tools",
    ];
    foreach ($mediaColumns as $column => $definition) {
        if (!$pdo->query("SHOW COLUMNS FROM project_media LIKE '$column'")->fetch()) {
            $pdo->exec("ALTER TABLE project_media ADD COLUMN $column $definition");
        }
    }
}

function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
