-- Digital Portfolio Database
-- Import this file in phpMyAdmin (Import tab) or run: mysql -u root < portfolio.sql

CREATE DATABASE IF NOT EXISTS digital_portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE digital_portfolio;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS project_media, project_folders, messages, experiences, achievements, projects, skills, education, profile, admins;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE profile (
  id INT PRIMARY KEY DEFAULT 1,
  full_name VARCHAR(120) NOT NULL,
  title VARCHAR(160) NOT NULL,
  tagline VARCHAR(255),
  bio TEXT,
  photo VARCHAR(255),
  email VARCHAR(120),
  phone VARCHAR(40),
  location VARCHAR(160),
  birthday VARCHAR(60),
  facebook VARCHAR(255),
  github VARCHAR(255),
  linkedin VARCHAR(255),
  resume_url VARCHAR(255),
  services_heading VARCHAR(160) NOT NULL DEFAULT 'How I can help',
  services_subtitle VARCHAR(255) NOT NULL DEFAULT 'Ways we can work together on your next idea.'
) ENGINE=InnoDB;

CREATE TABLE education (
  id INT AUTO_INCREMENT PRIMARY KEY,
  level VARCHAR(80) NOT NULL,
  school VARCHAR(160) NOT NULL,
  course VARCHAR(160),
  years VARCHAR(40),
  details TEXT,
  sort_order INT DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(60) NOT NULL,
  name VARCHAR(80) NOT NULL,
  level TINYINT UNSIGNED NOT NULL DEFAULT 50,
  sort_order INT DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description TEXT,
  tech VARCHAR(255),
  image VARCHAR(255),
  video VARCHAR(255),
  link VARCHAR(255),
  year VARCHAR(10),
  sort_order INT DEFAULT 0,
  folder_id INT NULL,
  INDEX idx_projects_folder_id (folder_id)
) ENGINE=InnoDB;

CREATE TABLE project_folders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_project_folder (project_id, name),
  CONSTRAINT fk_project_folders_project FOREIGN KEY (project_id)
    REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

ALTER TABLE projects
  ADD CONSTRAINT fk_projects_folder FOREIGN KEY (folder_id)
    REFERENCES project_folders(id) ON DELETE RESTRICT;

CREATE TABLE project_media (
  id INT AUTO_INCREMENT PRIMARY KEY,
  folder_id INT NOT NULL,
  media_type ENUM('image','video') NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  title VARCHAR(160) NOT NULL DEFAULT '',
  description TEXT,
  tools VARCHAR(255) NOT NULL DEFAULT '',
  year VARCHAR(40) NOT NULL DEFAULT '',
  path VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size INT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_project_media_folder FOREIGN KEY (folder_id)
    REFERENCES project_folders(id) ON DELETE CASCADE,
  INDEX idx_project_media_folder_created (folder_id, created_at, id)
) ENGINE=InnoDB;

CREATE TABLE achievements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  issuer VARCHAR(160),
  date_awarded VARCHAR(40),
  type ENUM('Achievement','Certificate','Award') DEFAULT 'Achievement',
  description TEXT,
  icon VARCHAR(30) DEFAULT 'code',
  image VARCHAR(255),
  sort_order INT DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE experiences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role VARCHAR(160) NOT NULL,
  organization VARCHAR(160),
  period VARCHAR(60),
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  description TEXT,
  sort_order INT DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL,
  subject VARCHAR(160),
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Default admin login:  admin / admin123   (CHANGE THIS after first login: Admin > Settings)
INSERT INTO admins (username, password_hash) VALUES
('admin', '$2y$10$iqdJvcO0qv6Xrk1LDuDc6ObjVGY.X0LHsMO89ueXKrL7JWT2S.hiq');

-- Sample content. Edit everything from the Admin panel.
INSERT INTO profile (id, full_name, title, tagline, bio, photo, email, phone, location, birthday, facebook, github, linkedin, resume_url) VALUES
(1, 'Joey Mae Romelo', 'BS Entertainment and Multimedia Computing Student',
 'Creative. Curious. Always building something new.',
 'Hello! I am a student of Entertainment and Multimedia Computing who loves combining technology and creativity. I enjoy designing, developing websites, and learning new digital tools that help tell stories and solve problems. This portfolio shows who I am, what I can do, and how I continue to grow.',
 'uploads/66f3e64637f44c6f.png', 'romelojoeymae94@gmail.com', '09543193973', 'Philippines', 'October 16, 2005',
 'https://facebook.com/', 'https://github.com/', 'https://linkedin.com/', '');

INSERT INTO education (level, school, course, years, details, sort_order) VALUES
('College', 'Your University Name', 'Bachelor of Science in Entertainment and Multimedia Computing', '2023 - Present', 'Focus on game development, multimedia design, animation, and web technologies.', 1),
('Senior High School', 'Your Senior High School', 'Strand / Track', '2021 - 2023', 'Graduated with honors. Active in school clubs and creative events.', 2),
('Junior High School', 'Your Junior High School', 'Secondary Education', '2017 - 2021', 'Built early interest in computers and digital art.', 3),
('Elementary', 'Your Elementary School', 'Primary Education', '2011 - 2017', 'Foundation of learning and values.', 4);

INSERT INTO skills (category, name, level, sort_order) VALUES
('Technology', 'HTML & CSS', 85, 1),
('Technology', 'JavaScript', 70, 2),
('Technology', 'PHP & MySQL', 60, 3),
('Technology', 'Microsoft Office', 90, 4),
('Creativity', 'Graphic Design', 80, 5),
('Creativity', 'Video Editing', 75, 6),
('Creativity', '2D / 3D Animation', 65, 7),
('Communication', 'Public Speaking', 70, 8),
('Communication', 'Teamwork & Collaboration', 90, 9),
('Personal', 'Time Management', 80, 10),
('Personal', 'Problem Solving', 85, 11);

INSERT INTO projects (title, description, tech, image, link, year, sort_order) VALUES
('Digital Portfolio Website', 'A personal web portfolio that presents my profile, skills, projects, and achievements in one organized place.', 'HTML, CSS, JavaScript, PHP, MySQL', '', '#', '2026', 1),
('Humot Scent Studio Business Plan', 'A business plan and brand concept for a perfume retail stall featuring a Scent Match quiz and a Tester Bar.', 'Research, Branding, Canva', '', '#', '2026', 2),
('Educational Tour Journal', 'A documented journal of an educational tour, written to reflect on learnings and experiences.', 'Microsoft Word, Photography', '', '#', '2026', 3);

INSERT INTO achievements (title, issuer, date_awarded, type, description, icon, image, sort_order) VALUES
('Graphic Design', '', '', 'Achievement', 'Creating visually compelling designs including logos, posters, brochures, social media graphics, branding materials, and promotional campaigns.', 'design', '', 1),
('Research Consultation', '', '', 'Achievement', 'Providing expert guidance in developing publishable research on software engineering, artificial intelligence, data analytics, and emerging information technologies.', 'research', '', 2),
('IT Support', '', '', 'Achievement', 'Providing reliable technical support, system troubleshooting, hardware and software maintenance, network configuration, and technology consulting.', 'support', '', 3),
('Portfolio & Information Systems', '', '', 'Achievement', 'Creating custom management information systems, portfolio websites, dashboards, and enterprise applications.', 'system', '', 4),
('UI/UX Design', '', '', 'Achievement', 'Designing intuitive and beautiful user interfaces with focus on user experience.', 'uiux', '', 5),
('Web Development', '', '', 'Achievement', 'Building responsive and modern web applications using the latest technologies.', 'web', '', 6),
('Mobile App Development', '', '', 'Achievement', 'Creating intuitive mobile applications for modern devices and platforms.', 'mobile', '', 7),
('API Development', '', '', 'Achievement', 'Building reliable APIs and integrations for connected applications and services.', 'api', '', 8);

INSERT INTO experiences (role, organization, period, rating, description, sort_order) VALUES
('Maria Santos', 'Creative Studio', 'Verified client', 5, 'Exceptional attention to detail and a strong understanding of our brand. The final work exceeded our expectations.', 1),
('Daniel Cruz', 'Tech Solutions', 'Verified client', 5, 'Professional, responsive, and easy to work with. Every milestone was delivered clearly and on time.', 2),
('Angela Reyes', 'Media & Events Co.', 'Verified client', 4, 'A thoughtful and creative partner who turned a complex idea into a polished and engaging result.', 3);
