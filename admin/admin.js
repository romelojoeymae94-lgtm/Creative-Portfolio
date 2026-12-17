(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  try {
    const saved = JSON.parse(localStorage.getItem('portfolioThemeColors') || '{}');
    if (saved.pink) document.documentElement.style.setProperty('--accent', saved.pink);
    if (saved.charcoal) document.documentElement.style.setProperty('--ink', saved.charcoal);
    if (saved.gray) document.documentElement.style.setProperty('--bg', saved.gray);
    if (saved.sky) document.documentElement.style.setProperty('--sky', saved.sky);
    if (saved.brown) document.documentElement.style.setProperty('--warm', saved.brown);
    if (saved.opacity) document.documentElement.style.setProperty('--surface-alpha', saved.opacity + '%');
  } catch (e) {}

  // Field types: t=text(default) | area | num | img | media | video | sel
  const SCHEMA = {
    education: { label: 'Education', primary: 'school', secondary: (r) => `${r.level} · ${r.years}`, fields: [
      { k: 'level', l: 'Level (e.g. College)' }, { k: 'school', l: 'School' }, { k: 'course', l: 'Course / Strand' },
      { k: 'years', l: 'Years (e.g. 2023 - Present)' }, { k: 'details', l: 'Details', t: 'area' }, { k: 'sort_order', l: 'Order (1 = first)', t: 'num' }] },
    skills: { label: 'Skills', primary: 'name', secondary: (r) => `${r.category} · ${r.level}%`, fields: [
      { k: 'category', l: 'Category (Technology, Creativity, Communication…)' }, { k: 'name', l: 'Skill name' },
      { k: 'level', l: 'Level (0-100)', t: 'num' }, { k: 'sort_order', l: 'Order', t: 'num' }] },
    projects: { label: 'Projects', primary: 'title', secondary: (r) => [r.year, r.tech].filter(Boolean).join(' · ') || 'Project', img: 'image', video: 'video', fields: [
      { k: 'title', l: 'Title' }, { k: 'tech', l: 'Tools used (comma separated)' },
      { k: 'image', l: 'Upload image or video', t: 'media' },
      { k: 'link', l: 'Link (optional)' }, { k: 'year', l: 'Year' }, { k: 'sort_order', l: 'Order', t: 'num' }] },
    achievements: { label: 'Services', primary: 'title', secondary: (r) => r.description || 'Service', img: 'image', fields: [
      { k: 'title', l: 'Service title' },
      { k: 'icon', l: 'Icon', t: 'sel', o: ['design','research','support','system','uiux','web','mobile','api','code','server'] },
      { k: 'description', l: 'Service description', t: 'area' },
      { k: 'image', l: 'Featured service image', t: 'img' },
      { k: 'sort_order', l: 'Order', t: 'num' }] },
    experiences: { label: 'Reviews', primary: 'role', secondary: (r) => `${r.organization} · ${r.rating || 5} stars`, fields: [
      { k: 'role', l: 'Client name' }, { k: 'organization', l: 'Company / Organization' }, { k: 'period', l: 'Status (e.g. Verified client)' },
      { k: 'rating', l: 'Rating (1-5)', t: 'num' }, { k: 'description', l: 'Client quote', t: 'area' }, { k: 'sort_order', l: 'Order', t: 'num' }] },
  };
  const PROFILE = [
    { k: 'full_name', l: 'Full name' }, { k: 'title', l: 'Title (e.g. BSEMC Student)' }, { k: 'tagline', l: 'Tagline' },
    { k: 'bio', l: 'About me / bio', t: 'area' }, { k: 'photo', l: 'Profile photo', t: 'img' },
    { k: 'email', l: 'Email' }, { k: 'phone', l: 'Phone' }, { k: 'location', l: 'Location' }, { k: 'birthday', l: 'Birthday' },
    { k: 'facebook', l: 'Facebook URL' }, { k: 'github', l: 'GitHub URL' }, { k: 'linkedin', l: 'LinkedIn URL' },
    { k: 'resume_url', l: 'Resume file', t: 'resume' },
    { k: 'services_heading', l: 'Services section heading' }, { k: 'services_subtitle', l: 'Services section subtitle' },
  ];
  const TABS = [['profile', 'Profile'], ...Object.entries(SCHEMA).map(([k, v]) => [k, v.label]), ['messages', 'Messages'], ['settings', 'Settings']];
  const TAB_ICONS = {
    profile: '<circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>',
    education: '<path d="m3 10 9-5 9 5-9 5Z"/><path d="M7 12v5c3 2 7 2 10 0v-5"/>',
    skills: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H3v-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.3 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3h4a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9A1.7 1.7 0 0 0 21 10h.1v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    projects: '<path d="M3 6h7l2 2h9v11H3Z"/>',
    achievements: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2M3 12h18"/>',
    experience: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
    messages: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
    settings: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>'
  };

  async function api(action, { table = '', body, method } = {}) {
    const url = `api.php?action=${action}${table ? '&table=' + table : ''}`;
    const opt = body === undefined && !method ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': window.CSRF }, body: JSON.stringify(body || {}) };
    const res = await fetch(url, opt);
    const data = await res.json().catch(() => ({ error: 'Invalid server response' }));
    if (!res.ok) { if (res.status === 401) location.href = 'login.php'; throw new Error(data.error || 'Request failed'); }
    return data;
  }
  function toast(m, err) {
    const t = $('#toast'); t.textContent = m; t.className = 'show' + (err ? ' err' : '');
    clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = ''), 2600);
  }
  function upload(file, kind, onProgress, action = 'upload', extra = {}) {
    return new Promise((resolve, reject) => {
      const fd = new FormData(); fd.append('file', file); fd.append('kind', kind);
      Object.entries(extra).forEach(([key, value]) => fd.append(key, value));
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `api.php?action=${action}`);
      xhr.setRequestHeader('X-CSRF', window.CSRF);
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round(e.loaded / e.total * 100)); };
      xhr.onerror = () => reject(new Error('Network error while uploading. Check the connection and try again.'));
      xhr.onload = () => {
        let data;
        try { data = JSON.parse(xhr.responseText); }
        catch (e) {
          const detail = xhr.responseText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
          reject(new Error(detail ? `Upload server error: ${detail.slice(0, 180)}` : 'The server returned an invalid upload response.'));
          return;
        }
        if (xhr.status === 401) { location.href = 'login.php'; return; }
        if (xhr.status < 200 || xhr.status >= 300) { reject(new Error(data.error || 'Upload failed.')); return; }
        const path = data.path || (data.media && data.media.path);
        if (!path) { reject(new Error('The server did not return the uploaded file path.')); return; }
        resolve(path);
      };
      xhr.send(fd);
    });
  }

  function fieldHtml(f, v, row = {}) {
    const val = esc(v ?? '');
    if (f.t === 'area') return `<label class="floating-field"><textarea name="${f.k}" rows="4" placeholder=" ">${val}</textarea><span>${f.l}</span></label>`;
    if (f.t === 'num') return `<label class="floating-field"><input type="number" name="${f.k}" value="${val || 0}" placeholder=" "><span>${f.l}</span></label>`;
    if (f.t === 'sel') return `<label>${f.l}<select name="${f.k}">${f.o.map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
    if (f.t === 'img') return `<label class="imgfield">${f.l}<input type="hidden" name="${f.k}" value="${val}"><input type="file" accept="image/jpeg,image/png,image/gif,image/webp" data-up="${f.k}">
      <progress class="upload-progress" max="100" value="0" hidden></progress><span class="upload-status" role="status" aria-live="polite"></span><img class="preview" ${v ? `src="../${val}"` : 'hidden'} alt=""></label>`;
    if (f.t === 'resume') return `<div class="resume-field"><label>${f.l}<input type="hidden" name="${f.k}" value="${val}">
      <input type="file" accept=".pdf,application/pdf" data-up="${f.k}" data-media-type="resume"></label>
      <small class="media-format-help">PDF — 10 MB or smaller</small>
      <progress class="upload-progress" max="100" value="0" hidden></progress><span class="upload-status" role="status" aria-live="polite"></span>
      ${v ? `<a class="resume-current" href="../${val}" target="_blank" rel="noopener">View current resume →</a>` : ''}</div>`;
    if (f.t === 'media') {
      const image = esc(v ?? '');
      const video = esc(row.video ?? '');
      return `<div class="imgfield media-field"><label>${f.l}<input type="hidden" name="image" value="${image}"><input type="hidden" name="video" value="${video}">
        <input type="file" accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm,video/quicktime,.jpg,.jpeg,.png,.gif,.webp,.mp4,.webm,.mov" data-up="media" data-media-type="media"></label>
        <small class="media-format-help">Choose an image or video — JPG, PNG, GIF, WebP, MP4, WebM, or MOV</small>
        <progress class="upload-progress" max="100" value="0" hidden></progress><span class="upload-status" role="status" aria-live="polite"></span>
        <img class="media-image-preview" ${image ? `src="../${image}"` : 'hidden'} alt="Project media preview">
        <video class="media-video-preview" controls preload="metadata" ${video ? `src="../${video}"` : 'hidden'}></video>
        <button type="button" class="btn sec sm remove-media" ${image || video ? '' : 'hidden'}>Remove media</button></div>`;
    }
    if (f.t === 'video') return `<div class="imgfield video-field"><label>${f.l}<input type="hidden" name="${f.k}" value="${val}">
      <input type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" data-up="${f.k}" data-media-type="video"></label>
      <progress class="upload-progress" max="100" value="0" hidden></progress><span class="upload-status" role="status" aria-live="polite"></span>
      <video class="video-preview" controls preload="metadata" ${v ? `src="../${val}"` : 'hidden'}></video>
      <button type="button" class="btn sec sm remove-video" ${v ? '' : 'hidden'}>Remove video</button></div>`;
    return `<label class="floating-field"><input name="${f.k}" value="${val}" placeholder=" "><span>${f.l}</span></label>`;
  }
  function bindUploads(scope, mediaContext = null) {
    let uploadsPending = 0;
    const submitButtons = [...scope.querySelectorAll('button[type="submit"]')];
    scope.querySelectorAll('input[data-up]').forEach((inp) => inp.addEventListener('change', async () => {
      const file = inp.files[0];
      if (!file) return;
      const field = inp.closest('.imgfield,.resume-field');
      const status = field.querySelector('.upload-status');
      const mediaPicker = inp.dataset.mediaType === 'media';
      const preview = field.querySelector('.preview');
      const ext = file.name.split('.').pop().toLowerCase();
      const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
      const videoExtensions = ['mp4', 'mov', 'webm'];
      const kind = mediaPicker
        ? (imageExtensions.includes(ext) ? 'image' : videoExtensions.includes(ext) ? 'video' : '')
        : inp.dataset.mediaType || 'image';
      const resumePicker = inp.dataset.mediaType === 'resume';
      const progress = field.querySelector('.upload-progress');
      status.className = 'upload-status';
      if (resumePicker) {
        const allowedResumeExtensions = ['pdf'];
        if (!allowedResumeExtensions.includes(ext)) {
          status.classList.add('err'); status.textContent = 'Choose a PDF resume.';
          inp.value = ''; return;
        }
        if (file.size > 10 * 1024 * 1024) {
          status.classList.add('err'); status.textContent = 'Resume must be 10 MB or smaller.';
          inp.value = ''; return;
        }
      }
      if (!kind && !resumePicker) {
        status.classList.add('err'); status.textContent = 'Choose a JPG, PNG, GIF, WebP, MP4, WebM, or MOV file.';
        inp.value = ''; return;
      }
      if (kind === 'video') {
        if (!videoExtensions.includes(ext)) {
          status.classList.add('err'); status.textContent = 'Choose an MP4, MOV, or WebM video.';
          inp.value = ''; return;
        }
        if (file.size > 35 * 1024 * 1024) {
          status.classList.add('err'); status.textContent = 'Video must be 35 MB or smaller.';
          inp.value = ''; return;
        }
      } else {
        if (!/^image\/(jpeg|png|gif|webp)$/.test(file.type) && !imageExtensions.includes(ext)) {
          status.classList.add('err'); status.textContent = 'Choose a JPG, PNG, GIF, or WEBP image.';
          inp.value = ''; return;
        }
        if (file.size > 15 * 1024 * 1024) {
          status.classList.add('err'); status.textContent = 'Image must be 15 MB or smaller.';
          inp.value = ''; return;
        }
      }
      inp.disabled = true;
      uploadsPending += 1;
      submitButtons.forEach((button) => { button.disabled = true; });
      progress.hidden = false; progress.value = 0;
      status.classList.add('pending'); status.textContent = 'Uploading… 0%';
      try {
        const action = mediaContext ? 'upload_project_item_media' : 'upload';
        const extra = mediaContext ? { project_id: mediaContext.projectId, folder_id: mediaContext.folderId } : {};
        const p = await upload(file, resumePicker ? 'resume' : kind, (percent) => { progress.value = percent; status.textContent = `Uploading… ${percent}%`; }, action, extra);
        if (resumePicker) {
          scope.querySelector(`input[name="${inp.dataset.up}"]`).value = p;
          const current = field.querySelector('.resume-current');
          if (current) current.href = '../' + p;
          else {
            const link = document.createElement('a');
            link.className = 'resume-current';
            link.href = '../' + p;
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = 'View current resume →';
            field.appendChild(link);
          }
        } else if (mediaPicker) {
          const imageInput = scope.querySelector('input[name="image"]');
          const videoInput = scope.querySelector('input[name="video"]');
          const imagePreview = field.querySelector('.media-image-preview');
          const videoPreview = field.querySelector('.media-video-preview');
          if (kind === 'video') {
            imageInput.value = '';
            videoInput.value = p;
            imagePreview.hidden = true;
            videoPreview.onerror = () => { status.className = 'upload-status err'; status.textContent = 'Uploaded, but the video preview could not be loaded.'; };
            videoPreview.src = '../' + p; videoPreview.hidden = false;
          } else {
            videoInput.value = '';
            imageInput.value = p;
            videoPreview.removeAttribute('src'); videoPreview.load(); videoPreview.hidden = true;
            imagePreview.onerror = () => { status.className = 'upload-status err'; status.textContent = 'Uploaded, but the image preview could not be loaded.'; };
            imagePreview.src = '../' + p; imagePreview.hidden = false;
          }
          field.querySelector('.remove-media').hidden = false;
        } else if (kind === 'video') {
          scope.querySelector(`input[name="${inp.dataset.up}"]`).value = p;
          const video = field.querySelector('.video-preview');
          video.onerror = () => { status.className = 'upload-status err'; status.textContent = 'Uploaded, but the video preview could not be loaded.'; };
          video.src = '../' + p; video.hidden = false;
          field.querySelector('.remove-video').hidden = false;
        } else {
          scope.querySelector(`input[name="${inp.dataset.up}"]`).value = p;
          preview.onload = () => { status.className = 'upload-status ok'; status.textContent = 'Image uploaded successfully.'; };
          preview.onerror = () => { status.className = 'upload-status err'; status.textContent = 'Uploaded, but the preview could not be loaded.'; };
          preview.src = '../' + p; preview.hidden = false;
        }
        status.classList.add('ok'); status.textContent = 'Upload complete.';
        toast(resumePicker ? 'Resume uploaded' : kind === 'video' ? 'Video uploaded' : 'Image uploaded');
      } catch (e) {
        status.className = 'upload-status err'; status.textContent = e.message || 'Image upload failed.';
        toast(e.message, true);
      } finally {
        progress.hidden = true;
        uploadsPending -= 1;
        submitButtons.forEach((button) => { button.disabled = uploadsPending > 0; });
        inp.disabled = false;
      }
    }));
    scope.querySelectorAll('.remove-video').forEach((button) => button.addEventListener('click', () => {
      const field = button.closest('.video-field');
      field.querySelector('input[type="hidden"][name="video"]').value = '';
      field.querySelector('.video-preview').removeAttribute('src');
      field.querySelector('.video-preview').load();
      field.querySelector('.video-preview').hidden = true;
      field.querySelector('input[type="file"]').value = '';
      button.hidden = true;
      const status = field.querySelector('.upload-status');
      status.className = 'upload-status'; status.textContent = 'Video will be removed when you save.';
    }));
    scope.querySelectorAll('.remove-media').forEach((button) => button.addEventListener('click', () => {
      const field = button.closest('.media-field');
      field.querySelector('input[name="image"]').value = '';
      field.querySelector('input[name="video"]').value = '';
      const image = field.querySelector('.media-image-preview');
      const video = field.querySelector('.media-video-preview');
      image.removeAttribute('src'); image.hidden = true;
      video.removeAttribute('src'); video.load(); video.hidden = true;
      field.querySelector('input[type="file"]').value = '';
      button.hidden = true;
      const status = field.querySelector('.upload-status');
      status.className = 'upload-status'; status.textContent = 'Media will be removed when you save.';
    }));
  }
  const formData = (form) => Object.fromEntries(new FormData(form));

  /* ---------- views ---------- */
  let current = 'profile';
  async function show(tab) {
    current = tab;
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    $('#title').textContent = TABS.find((t) => t[0] === tab)[1];
    $('#addBtn').style.display = SCHEMA[tab] ? '' : 'none';
    const box = $('#content');
    box.classList.remove('content-enter');
    void box.offsetWidth;
    box.classList.add('content-enter');
    box.innerHTML = 'Loading…';
    try {
      if (tab === 'profile') return await viewProfile(box);
      if (tab === 'messages') return await viewMessages(box);
      if (tab === 'settings') return viewSettings(box);
      await viewList(box, tab);
    } catch (e) { box.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }

  async function viewProfile(box) {
    const p = await api('profile');
    const section = (title, icon, keys) => `<section class="profile-section"><h3>${icon} ${title}</h3><div class="profile-section-fields">${keys.map((key) => {
      const field = PROFILE.find((item) => item.k === key);
      return field ? fieldHtml(field, p[field.k]) : '';
    }).join('')}</div></section>`;
    box.innerHTML = `<form class="panel profile-panel" id="pf">
      ${section('Profile Details', '●', ['full_name', 'title', 'tagline', 'bio'])}
      ${section('Profile Photo', '▣', ['photo'])}
      ${section('Resume', '▤', ['resume_url'])}
      ${section('Contact Details', '♥', ['email', 'phone', 'location', 'birthday', 'website'])}
      ${section('Services Section', '✦', ['services_heading', 'services_subtitle'])}
      <div class="profile-actions"><button class="btn" type="submit">Save profile</button></div>
    </form>`;
    bindUploads(box);
    $('#pf').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('save_profile', { body: formData(e.target) });
        $('#pf').classList.remove('action-highlight');
        void $('#pf').offsetWidth;
        $('#pf').classList.add('action-highlight');
        toast('Profile saved');
      } catch (er) { toast(er.message, true); }
    };
  }

  async function viewList(box, tab) {
    const S = SCHEMA[tab], rows = await api('list', { table: tab });
    box.innerHTML = rows.length ? rows.map((r) => `
      <article class="row"><div style="display:flex;gap:12px;align-items:center;min-width:0">
        ${S.video && r[S.video] ? `<video class="th" src="../${esc(r[S.video])}" muted preload="metadata"></video>` : S.img && r[S.img] ? `<img class="th" src="../${esc(r[S.img])}" alt="">` : ''}
        <div class="info"><b>${esc(r[S.primary])}</b><small>${esc(S.secondary(r))}</small></div></div>
        <div class="acts"><button class="btn sec sm" data-edit="${r.id}">Edit</button><button class="btn danger sm" data-del="${r.id}">Delete</button></div></article>`).join('')
      : tab === 'projects'
        ? `<p class="empty">Nothing here yet. Click '+ Add new' to create your first project.</p>`
        : '<p class="empty">Nothing here yet. Click “+ Add new”.</p>';
    box.onclick = async (e) => {
      const ed = e.target.closest('[data-edit]')?.dataset.edit;
      const del = e.target.closest('[data-del]')?.dataset.del;
      if (ed) openDialog(tab, rows.find((r) => r.id == ed));
      if (del && confirm('Delete this item?')) {
        const rowElement = e.target.closest('.row');
        rowElement?.classList.add('action-highlight');
        try {
          const result = await api('delete', { table: tab, body: { id: +del } });
          toast(result.warning || 'Deleted', Boolean(result.warning));
          show(tab);
        } catch (er) { toast(er.message, true); }
      }
    };
    box.onkeydown = null;
  }

  async function viewProjectFolders(box, projectId) {
    const query = await fetch(`api.php?action=project_folders&project_id=${projectId}`);
    const result = await query.json().catch(() => ({ error: 'Invalid server response' }));
    if (!query.ok) {
      box.innerHTML = `<p class="empty">${esc(result.error || 'Could not load project folders.')}</p>`;
      return;
    }
    const project = result.project;
    const folders = result.folders || [];
    box.innerHTML = `<div class="folder-toolbar"><div><p class="meta">Project media</p><h2>${esc(project.title)}</h2></div>
      <div class="folder-toolbar-actions"><button class="btn sec" data-back-projects>Back to projects</button></div></div>
      ${folders.length ? `<div class="project-folders">${folders.map((folder) => `
        <article class="folder-card folder-card-clickable" data-open-folder="${folder.id}" tabindex="0" aria-label="Open ${esc(folder.name)} folder">
          <header><button class="folder-open" data-open-folder="${folder.id}"><span class="project-folder-icon" aria-hidden="true">📁</span>
            <span><strong>${esc(folder.name)}</strong><small>${folder.items_count} project${folder.items_count === 1 ? '' : 's'} · ${folder.media.length} file${folder.media.length === 1 ? '' : 's'}</small></span></button>
          <div class="acts"><button class="btn sec sm" data-rename-folder="${folder.id}">Rename</button><button class="btn danger sm" data-delete-folder="${folder.id}">Delete folder</button></div></header>
          <div class="folder-upload-controls"><label>Upload image<input type="file" accept="image/jpeg,image/png,image/gif,image/webp" data-folder-upload="${folder.id}" data-kind="image"></label>
            <label>Upload video<input type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" data-folder-upload="${folder.id}" data-kind="video"></label></div>
          <progress class="folder-upload-progress" data-progress="${folder.id}" max="100" value="0" hidden></progress>
          <p class="folder-upload-status" data-status="${folder.id}" role="status" aria-live="polite"></p>
          <div class="folder-media-grid">${folder.media.length ? folder.media.map((media) => `
            <article class="folder-media-item">
              ${media.media_type === 'video'
                ? `<video controls preload="metadata" src="../${esc(media.path)}"></video>`
                : `<a href="../${esc(media.path)}" target="_blank" rel="noopener"><img src="../${esc(media.path)}" alt="${esc(media.original_name)}"></a>`}
              <div class="folder-media-details"><span title="${esc(media.original_name)}">${esc(media.original_name)}</span>
                <small>${(Number(media.file_size) / (1024 * 1024)).toFixed(2)} MB</small>
                <button class="btn danger sm" data-delete-media="${media.id}" data-project="${projectId}" data-filename="${esc(media.original_name)}">Delete file</button></div>
            </article>`).join('') : '<p class="empty">This folder is empty. Upload an image or video to get started.</p>'}</div>
        </article>`).join('')}</div>` : '<p class="empty">No folders yet. Create a folder to organize this project’s media.</p>'}`;

    box.onclick = async (e) => {
      if (e.target.closest('[data-back-projects]')) return show('projects');
      const rename = e.target.closest('[data-rename-folder]')?.dataset.renameFolder;
      if (rename) {
        const folder = folders.find((item) => item.id == rename);
        const name = prompt('Rename folder:', folder.name);
        if (!name || name === folder.name) return;
        try { await api('rename_folder', { body: { project_id: projectId, folder_id: +rename, name } }); toast('Folder renamed'); await viewProjectFolders(box, projectId); }
        catch (error) { toast(error.message, true); }
        return;
      }
      const removeFolder = e.target.closest('[data-delete-folder]')?.dataset.deleteFolder;
      if (removeFolder) {
        const folder = folders.find((item) => item.id == removeFolder);
        if (!confirm(`Delete “${folder.name}” and all ${folder.media.length} file(s) inside it?`)) return;
        try { await api('delete_folder', { body: { project_id: projectId, folder_id: +removeFolder } }); toast('Folder deleted'); await viewProjectFolders(box, projectId); }
        catch (error) { toast(error.message, true); }
        return;
      }
      const mediaId = e.target.closest('[data-delete-media]')?.dataset.deleteMedia;
      if (mediaId) {
        const button = e.target.closest('[data-delete-media]');
        if (!confirm(`Delete “${button.dataset.filename}”?`)) return;
        try { await api('delete_folder_media', { body: { project_id: projectId, media_id: +mediaId } }); toast('File deleted'); await viewProjectFolders(box, projectId); }
        catch (error) { toast(error.message, true); }
        return;
      }
      const openFolder = e.target.closest('[data-open-folder]')?.dataset.openFolder;
      if (openFolder && (e.target.closest('button[data-open-folder]') || !e.target.closest('button,input,video,a,.folder-upload-controls'))) {
        return viewFolderItems(box, projectId, +openFolder);
      }
    };
    box.onkeydown = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-open-folder].folder-card-clickable')) {
        e.preventDefault();
        viewFolderItems(box, projectId, +e.target.dataset.openFolder);
      }
    };

    bindFolderUploads(box, projectId, () => viewProjectFolders(box, projectId));
  }

  async function viewFolderItems(box, projectId, folderId) {
    const query = await fetch(`api.php?action=folder_projects&project_id=${projectId}&folder_id=${folderId}`);
    const result = await query.json().catch(() => ({ error: 'Invalid server response' }));
    if (!query.ok) {
      box.innerHTML = `<p class="empty">${esc(result.error || 'Could not load folder projects.')}</p>`;
      return;
    }
    const { folder, projects, media } = result;
    box.innerHTML = `<div class="folder-toolbar"><div><p class="meta">${esc(folder.project_title)}</p><h2>${esc(folder.name)}</h2></div>
      <div class="folder-toolbar-actions"><button class="btn sec" data-back-folders>← Back to Folders</button><button class="btn" data-add-project>+ Add projects</button></div></div>
      <h3 class="folder-section-title">Projects in this folder</h3>
      ${projects.length ? projects.map((project) => `<div class="row"><div class="project-row-main">
        ${project.video ? `<video class="th" src="../${esc(project.video)}" muted preload="metadata"></video>` : project.image ? `<img class="th" src="../${esc(project.image)}" alt="">` : '<span class="project-folder-icon" aria-hidden="true">▧</span>'}
        <div class="info"><b>${esc(project.title)}</b><small>${esc(project.year)} · ${esc(project.tech)}</small></div></div>
        <div class="acts"><button class="btn sec sm" data-edit-item="${project.id}">Edit</button><button class="btn danger sm" data-delete-item="${project.id}">Delete</button></div></div>`).join('')
        : `<p class="empty">This folder has no projects yet. Click '+ Add projects' to add one.</p>`}
      <section class="folder-card folder-assets"><h3>Folder media</h3>
        <div class="folder-upload-controls">
          <div class="folder-upload-control"><label>Upload image<input type="file" accept="image/jpeg,image/png,image/gif,image/webp" data-folder-upload="${folderId}" data-kind="image"></label>
            <input type="text" data-media-title placeholder="Title" maxlength="160">
            <textarea data-media-description rows="2" placeholder="Description" maxlength="5000"></textarea>
            <input type="text" data-media-tools placeholder="Tools used" maxlength="255">
            <input type="text" data-media-year placeholder="Year" maxlength="40"></div>
          <div class="folder-upload-control"><label>Upload video<input type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" data-folder-upload="${folderId}" data-kind="video"></label>
            <input type="text" data-media-title placeholder="Title" maxlength="160">
            <textarea data-media-description rows="2" placeholder="Description" maxlength="5000"></textarea>
            <input type="text" data-media-tools placeholder="Tools used" maxlength="255">
            <input type="text" data-media-year placeholder="Year" maxlength="40"></div>
        </div>
        <progress class="folder-upload-progress" data-progress="${folderId}" max="100" value="0" hidden></progress>
        <p class="folder-upload-status" data-status="${folderId}" role="status" aria-live="polite"></p>
        <div class="folder-media-grid">${media.length ? media.map((item) => `
          <article class="folder-media-item">
            ${item.media_type === 'video' ? `<video controls preload="metadata" src="../${esc(item.path)}"></video>` : `<a href="../${esc(item.path)}" target="_blank" rel="noopener"><img src="../${esc(item.path)}" alt="${esc(item.original_name)}"></a>`}
            <div class="folder-media-details"><strong>${esc(item.title || item.original_name)}</strong><small>${(Number(item.file_size) / (1024 * 1024)).toFixed(2)} MB</small>
              ${item.description ? `<p>${esc(item.description)}</p>` : ''}
              ${item.tools ? `<small>Tools: ${esc(item.tools)}</small>` : ''}
              ${item.year ? `<small>Year: ${esc(item.year)}</small>` : ''}
              <button class="btn sec sm" data-edit-media="${item.id}" data-project="${projectId}" data-folder="${folderId}">Edit details</button>
              <button class="btn danger sm" data-delete-media="${item.id}" data-project="${projectId}" data-filename="${esc(item.original_name)}">Delete file</button></div>
          </article>`).join('') : '<p class="empty">No direct folder media uploaded.</p>'}</div>
      </section>`;

    box.onclick = async (e) => {
      if (e.target.closest('[data-back-folders]')) return viewProjectFolders(box, projectId);
      if (e.target.closest('[data-add-project]')) return openDialog('projects', { folder_id: folderId }, { projectId, folderId });
      const edit = e.target.closest('[data-edit-item]')?.dataset.editItem;
      if (edit) return openDialog('projects', projects.find((item) => item.id == edit), { projectId, folderId });
      const del = e.target.closest('[data-delete-item]')?.dataset.deleteItem;
      if (del && confirm('Delete this project?')) {
        try { await api('delete', { table: 'projects', body: { id: +del } }); toast('Project deleted'); await viewFolderItems(box, projectId, folderId); }
        catch (error) { toast(error.message, true); }
        return;
      }
      const mediaId = e.target.closest('[data-delete-media]')?.dataset.deleteMedia;
      const editMediaId = e.target.closest('[data-edit-media]')?.dataset.editMedia;
      if (editMediaId) {
        const mediaItem = media.find((item) => item.id == editMediaId);
        if (mediaItem) openMediaDialog(mediaItem, projectId, folderId);
        return;
      }
      if (mediaId) {
        const button = e.target.closest('[data-delete-media]');
        if (!confirm(`Delete “${button.dataset.filename}”?`)) return;
        try { await api('delete_folder_media', { body: { project_id: projectId, media_id: +mediaId } }); toast('File deleted'); await viewFolderItems(box, projectId, folderId); }
        catch (error) { toast(error.message, true); }
      }
    };
    bindFolderUploads(box, projectId, () => viewFolderItems(box, projectId, folderId));
  }

  function bindFolderUploads(box, projectId, refresh) {
    box.querySelectorAll('input[data-folder-upload]').forEach((input) => input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      const kind = input.dataset.kind;
      const folderId = input.dataset.folderUpload;
      const control = input.closest('.folder-upload-control');
      const title = control.querySelector('[data-media-title]').value.trim();
      const description = control.querySelector('[data-media-description]').value.trim();
      const tools = control.querySelector('[data-media-tools]').value.trim();
      const year = control.querySelector('[data-media-year]').value.trim();
      const status = box.querySelector(`[data-status="${folderId}"]`);
      const progress = box.querySelector(`[data-progress="${folderId}"]`);
      const ext = file.name.split('.').pop().toLowerCase();
      const valid = kind === 'image'
        ? ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext) && file.size <= 15 * 1024 * 1024
        : ['mp4', 'mov', 'webm'].includes(ext) && file.size <= 35 * 1024 * 1024;
      if (!valid) {
        status.className = 'folder-upload-status err';
        status.textContent = kind === 'image'
          ? 'Choose a JPG, PNG, GIF, or WEBP image up to 15 MB.'
          : 'Choose an MP4, MOV, or WebM video up to 35 MB.';
        input.value = '';
        return;
      }
      if (!title) {
        status.className = 'folder-upload-status err';
        status.textContent = 'Add a title before uploading this file.';
        input.value = '';
        return;
      }
      input.disabled = true;
      progress.hidden = false; progress.value = 0;
      status.className = 'folder-upload-status pending'; status.textContent = 'Uploading… 0%';
      try {
        await upload(file, kind, (percent) => { progress.value = percent; status.textContent = `Uploading… ${percent}%`; }, 'upload_folder_media', { project_id: projectId, folder_id: folderId, title, description, tools, year });
        toast(`${kind === 'image' ? 'Image' : 'Video'} uploaded`);
        await refresh();
      } catch (error) {
        status.className = 'folder-upload-status err'; status.textContent = error.message || 'Upload failed.';
      } finally {
        input.disabled = false;
        progress.hidden = true;
      }
    }));
  }

  function openMediaDialog(media, projectId, folderId) {
    const dlg = $('#dlg'), form = $('#dlgForm');
    const fields = [
      { k: 'title', l: 'Title' },
      { k: 'description', l: 'Description', t: 'area' },
      { k: 'tools', l: 'Tools used' },
      { k: 'year', l: 'Year' }
    ];
    form.innerHTML = `<h3>Edit media details</h3>${fields.map((f) => fieldHtml(f, media[f.k])).join('')}
      <div class="dlg-actions"><button type="button" class="btn sec" id="cancel">Cancel</button><button class="btn" type="submit">Save details</button></div>`;
    $('#cancel').onclick = () => dlg.close();
    form.onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('update_folder_media', { body: { project_id: projectId, media_id: media.id, ...formData(form) } });
        dlg.close();
        toast('Media details saved');
        await viewFolderItems($('#content'), projectId, folderId);
      } catch (error) { toast(error.message, true); }
    };
    dlg.showModal();
  }

  function openDialog(tab, row = {}, mediaContext = null) {
    const S = SCHEMA[tab], dlg = $('#dlg'), form = $('#dlgForm');
    const folderId = mediaContext?.folderId || row.folder_id || 0;
    const folderInput = tab === 'projects' ? `<input type="hidden" name="folder_id" value="${folderId}">` : '';
    form.innerHTML = `<h3>${row.id ? 'Edit' : 'Add'} ${S.label.toLowerCase()}</h3>${folderInput}${S.fields.map((f) => fieldHtml(f, row[f.k], row)).join('')}
      <div class="dlg-actions"><button type="button" class="btn sec" id="cancel">Cancel</button><button class="btn" type="submit">Save</button></div>`;
    bindUploads(form, mediaContext);
    $('#cancel').onclick = () => dlg.close();
    form.onsubmit = async (e) => {
      e.preventDefault();
      try {
        const result = await api('save', { table: tab, body: { ...formData(form), id: row.id || 0 } });
        dlg.close();
        const content = $('#content');
        content.classList.remove('action-highlight');
        void content.offsetWidth;
        content.classList.add('action-highlight');
        toast(result.warning || 'Saved', Boolean(result.warning));
        if (mediaContext) await viewFolderItems(form.closest('#content') || $('#content'), mediaContext.projectId, mediaContext.folderId);
        else show(tab);
      }
      catch (er) { toast(er.message, true); }
    };
    dlg.showModal();
  }

  async function viewMessages(box) {
    const rows = await api('messages');
    box.innerHTML = rows.length ? rows.map((m) => `
      <div class="row msg"><div style="display:flex;justify-content:space-between;gap:10px"><div class="info"><b>${esc(m.subject || '(no subject)')}</b>
      <small>${esc(m.name)} · <a href="mailto:${esc(m.email)}">${esc(m.email)}</a> · ${esc(m.created_at)}</small></div>
      <button class="btn danger sm" data-del="${m.id}">Delete</button></div><p>${esc(m.message)}</p></div>`).join('') : '<p class="empty">No messages yet.</p>';
    box.onclick = async (e) => {
      const del = e.target.dataset.del;
      if (del && confirm('Delete this message?')) { await api('delete', { table: 'messages', body: { id: +del } }); show('messages'); }
    };
  }

  function viewSettings(box) {
    box.onclick = null;
    box.innerHTML = `<form class="panel theme-settings" id="themeSettings"><h3>Customize theme</h3>
      <section class="theme-settings-section"><h4>🖼️ BACKGROUND</h4><label>Background color</label>
        ${[['light','☁️ Light','#f3f5f7'],['pink','🌸 Light Pink','#f7edef'],['dark','🌙 Dark','#202126']].map(([key,label,color]) => `<button type="button" class="theme-choice" data-admin-group="background" data-admin-key="${key}"><span style="background:${color}"></span>${label}</button>`).join('')}
        <label class="range-label">Surface opacity <output id="adminOpacityValue">100%</output><input type="range" name="opacity" min="70" max="100" value="100"></label>
        <label class="admin-toggle"><span>Gradient</span><input type="checkbox" name="gradient" checked><i></i></label>
      </section>
      <section class="theme-settings-section"><h4>🔤 TEXT</h4><label>Text color</label>
        ${[['dark','Dark','#27282d'],['gray','Light gray','#727782'],['pink','Soft pink','#ee9ca9'],['sky','Sky blue','#91baca']].map(([key,label,color]) => `<button type="button" class="theme-choice" data-admin-group="text" data-admin-key="${key}" aria-label="${label}"><span class="theme-choice-swatch" aria-hidden="true" style="background:${color}"></span><span class="theme-choice-name">${label}</span></button>`).join('')}
      </section>
      <section class="theme-settings-section"><h4>⭐ ICONS / ACCENTS</h4><label>Icon & accent color</label>
        ${[['pink','Soft pink','#ee9ca9'],['sky','Sky blue','#91baca'],['brown','Light brown','#b99e82'],['charcoal','Charcoal','#27282d']].map(([key,label,color]) => `<button type="button" class="theme-choice" data-admin-group="accent" data-admin-key="${key}" aria-label="${label}"><span class="theme-choice-swatch" aria-hidden="true" style="background:${color}"></span><span class="theme-choice-name">${label}</span></button>`).join('')}
      </section>
      <div><button class="btn" type="submit">Done</button><button class="btn sec" type="button" id="themeReset" style="margin-left:8px">Reset</button></div>
      </form>
      <form class="panel" id="pw"><h3>Change password</h3>
      <label class="floating-field"><input type="password" name="current" placeholder=" " required><span>Current password</span></label>
      <label class="floating-field"><input type="password" name="new" minlength="6" placeholder=" " required><span>New password (min 6 characters)</span></label>
      <div><button class="btn" type="submit">Update password</button></div></form>`;
    const palette = { light:'#f3f5f7', pink:'#f7edef', dark:'#202126', sky:'#91baca', brown:'#b99e82', charcoal:'#27282d', gray:'#727782' };
    const saved = (() => { try { return JSON.parse(localStorage.getItem('portfolioThemeColors') || '{}'); } catch (e) { return {}; } })();
    const selections = { background:saved.background || 'light', text:saved.text || 'dark', accent:saved.accent || 'pink' };
    $('#themeSettings').querySelectorAll('[data-admin-group]').forEach((button) => {
      button.classList.toggle('active', selections[button.dataset.adminGroup] === button.dataset.adminKey);
      button.onclick = () => {
        selections[button.dataset.adminGroup] = button.dataset.adminKey;
        button.parentElement.querySelectorAll('[data-admin-group="' + button.dataset.adminGroup + '"]').forEach((option) => option.classList.toggle('active', option === button));
        const backgrounds = { light:'#f3f5f7', pink:'#f7edef', dark:'#202126' };
        const textColors = { dark:'#27282d', gray:'#727782', pink:'#ee9ca9', sky:'#91baca' };
        const accentColors = { pink:'#ee9ca9', sky:'#91baca', brown:'#b99e82', charcoal:'#27282d' };
        document.documentElement.style.setProperty('--bg', backgrounds[selections.background]);
        document.documentElement.style.setProperty('--ink', textColors[selections.text]);
        document.documentElement.style.setProperty('--accent', accentColors[selections.accent]);
        document.documentElement.dataset.theme = selections.background === 'dark' ? 'dark' : 'light';
      };
    });
    const savedOpacity = localStorage.getItem('portfolioSurfaceOpacity');
    if (savedOpacity) {
      $('#themeSettings').querySelector('[name="opacity"]').value = savedOpacity;
      $('#adminOpacityValue').textContent = savedOpacity + '%';
    }
    $('#themeSettings').querySelector('[name="opacity"]').oninput = (e) => {
      $('#adminOpacityValue').textContent = e.target.value + '%';
      document.documentElement.style.setProperty('--surface-alpha', e.target.value + '%');
    };
    if (localStorage.getItem('portfolioGradient') === 'false') $('#themeSettings').querySelector('[name="gradient"]').checked = false;
    $('#themeSettings').addEventListener('submit', (e) => {
      e.preventDefault();
      const values = formData(e.target);
      const themeValues = { ...palette, ...selections };
      localStorage.setItem('portfolioThemeColors', JSON.stringify(themeValues));
      localStorage.setItem('portfolioSurfaceOpacity', values.opacity);
      localStorage.setItem('portfolioGradient', values.gradient ? 'true' : 'false');
      localStorage.setItem('theme', selections.background === 'dark' ? 'dark' : 'light');
      document.documentElement.style.setProperty('--accent', selections.accent === 'sky' ? '#91baca' : selections.accent === 'brown' ? '#b99e82' : selections.accent === 'charcoal' ? '#27282d' : '#ee9ca9');
      document.documentElement.style.setProperty('--ink', selections.text === 'gray' ? '#727782' : selections.text === 'pink' ? '#ee9ca9' : selections.text === 'sky' ? '#91baca' : '#27282d');
      document.documentElement.style.setProperty('--bg', selections.background === 'dark' ? '#202126' : selections.background === 'pink' ? '#f7edef' : '#f3f5f7');
      document.documentElement.style.setProperty('--sky', palette.sky);
      document.documentElement.style.setProperty('--warm', palette.brown);
      document.documentElement.style.setProperty('--surface-alpha', values.opacity + '%');
      document.documentElement.style.setProperty('--gradient-enabled', values.gradient ? '1' : '0');
      document.documentElement.dataset.theme = selections.background === 'dark' ? 'dark' : 'light';
      toast('Theme applied');
    });
    $('#themeReset').addEventListener('click', () => {
      localStorage.removeItem('portfolioThemeColors');
      localStorage.removeItem('portfolioSurfaceOpacity');
      localStorage.removeItem('portfolioGradient');
      localStorage.removeItem('theme');
      location.reload();
    });
    $('#pw').onsubmit = async (e) => {
      e.preventDefault();
      try { await api('password', { body: formData(e.target) }); toast('Password updated'); e.target.reset(); } catch (er) { toast(er.message, true); }
    };
  }

  /* ---------- init ---------- */
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<button data-t="${k}"><span class="tab-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICONS[k] || TAB_ICONS.profile}</svg></span><span>${l}</span></button>`).join('');
  $('#tabs').onclick = (e) => { const button = e.target.closest('[data-t]'); if (button) show(button.dataset.t); };
  $('#addBtn').onclick = () => {
    if (SCHEMA[current]) openDialog(current);
  };
  show('profile');
})();
