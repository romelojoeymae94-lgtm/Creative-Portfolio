# Digital Portfolio (HTML, CSS, JavaScript, PHP + MySQL)

## Paano gamitin (XAMPP / Laragon / WAMP)
1. I-extract ang folder na `digital-portfolio` sa `C:\xampp\htdocs\`
2. Buksan ang XAMPP Control Panel at i-start ang **Apache** at **MySQL**.
3. Pumunta sa http://localhost/phpmyadmin -> tab na **Import** -> piliin ang `database/portfolio.sql` -> **Go**.
   (Gagawa ito ng database na `digital_portfolio` at lalagyan ng sample content.)
4. Buksan ang http://localhost/digital-portfolio/  -> ito ang portfolio mo.
5. Admin panel: http://localhost/digital-portfolio/admin/login.php
   - Username: `admin`   Password: `admin123`  (palitan agad sa **Settings**)
6. Sa admin, i-edit ang Profile, Education, Skills, Projects, Achievements, Experiences. Sa Projects, gamitin ang **+ Add new** para gumawa ng named project folder. Buksan ito, pumili ng subfolder, at gamitin ang **+ Add projects** para magdagdag ng project items na may image o video. Images hanggang 15 MB; MP4, MOV, AVI, at WebM videos hanggang 35 MB. Puwede ring mag-upload ng photos/certificates sa Profile at Achievements.

Makikita ang preview/progress habang nag-a-upload. Para sa uploads sa hosting, tiyaking ang PHP `upload_max_filesize` at `post_max_size` ay hindi bababa sa 40M.

## Kung may ibang MySQL password
I-edit ang `config.php` (DB_USER, DB_PASS).

## Folder structure
- index.html, css/style.css, js/main.js  -> public portfolio
- api/portfolio.php, api/contact.php     -> public endpoints (read data / contact form)
- admin/                                 -> login + dashboard (CRUD, upload, messages, password)
- database/portfolio.sql                 -> MySQL schema + sample data
- uploads/                               -> uploaded images, project videos, and folder media

## Para sa online hosting
Gumamit ng PHP + MySQL host, i-upload ang laman, i-import ang SQL, at i-update ang `config.php`.
Palitan ang default admin password bago i-publish.
