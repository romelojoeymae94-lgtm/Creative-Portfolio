(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^(https?:\/\/|mailto:|#|uploads\/)/i.test(u || '') ? esc(u) : '#');
  const imgSrc = (p) => (p ? esc(p) : '');

  const portfolioUrl = () => location.origin + location.pathname;
  const shareToast = document.createElement('div');
  shareToast.className = 'share-toast';
  shareToast.setAttribute('role', 'status');
  shareToast.setAttribute('aria-live', 'polite');
  document.body.appendChild(shareToast);
  let shareToastTimer;
  const showShareToast = (message) => {
    shareToast.textContent = message;
    shareToast.classList.add('show');
    clearTimeout(shareToastTimer);
    shareToastTimer = setTimeout(() => shareToast.classList.remove('show'), 2400);
  };
  const copyShareLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch (error) {
      const input = document.createElement('textarea');
      input.value = url;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
  };
  const shareControls = (title, url, className = '') => `
    <div class="project-share ${className}" aria-label="Share ${esc(title)}">
      <button type="button" data-share-platform="facebook" data-share-url="${esc(url)}" data-share-title="${esc(title)}" aria-label="Share ${esc(title)} on Facebook" title="Share on Facebook">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-3 0-5 2-5 5v3H6v4h3v5h4v-5h3l1-4h-4V9c0-.6.4-1 1-1Z"/></svg>
      </button>
      <button type="button" data-share-platform="instagram" data-share-url="${esc(url)}" data-share-title="${esc(title)}" aria-label="Share ${esc(title)} on Instagram" title="Share on Instagram">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/></svg>
      </button>
      <button type="button" data-share-platform="behance" data-share-url="${esc(url)}" data-share-title="${esc(title)}" aria-label="Share ${esc(title)} on Behance" title="Share on Behance">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h6.5c3 0 4.5 1.4 4.5 3.6 0 1.5-.8 2.5-2 3 1.7.5 2.7 1.7 2.7 3.6 0 2.8-2.1 4.3-5.2 4.3H3V5Zm3 2.8v3h3c1.2 0 1.8-.5 1.8-1.5S10.2 7.8 9 7.8H6Zm0 5.8v3.1h3.2c1.4 0 2.1-.6 2.1-1.6 0-1-.7-1.5-2.1-1.5H6Zm9.5-5h5.8M16.5 11.5c.6-.9 1.5-1.4 2.7-1.4 2.2 0 3.8 1.6 3.8 4.2v.7h-7.2c.2 1.4 1.2 2.2 2.8 2.2 1 0 1.8-.3 2.5-.9l1 1.7c-1 .8-2.3 1.2-3.8 1.2-3.1 0-5.2-2-5.2-5 0-1.4.5-2.7 1.4-3.7Zm.1 2.1h4.2c-.1-1.1-.8-1.8-2-1.8-1.1 0-1.9.7-2.2 1.8Z"/></svg>
      </button>
      <button type="button" data-share-platform="pinterest" data-share-url="${esc(url)}" data-share-title="${esc(title)}" aria-label="Share ${esc(title)} on Pinterest" title="Share on Pinterest">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.7 19.3c0-.8 0-1.8.2-2.7l1.3-5.5c-.2-.5-.3-1.1-.3-1.7 0-1.6.9-2.8 2.1-2.8 1 0 1.5.7 1.5 1.7 0 1-.6 2.5-.9 3.8-.3 1.1.6 2 1.7 2 2.1 0 3.7-2.2 3.7-5.3 0-2.8-2-4.7-4.8-4.7-3.3 0-5.2 2.5-5.2 5.1 0 1 .4 2 .8 2.6.1.1.1.2.1.4l-.3 1.2c-.1.4-.4.5-.8.3-1.5-.7-2.4-2.8-2.4-4.5 0-3.7 2.7-7 7.7-7 4 0 7.1 2.9 7.1 6.7 0 4-2.5 7.2-6 7.2-1.2 0-2.3-.6-2.7-1.3l-.7 2.7c-.3 1.1-.9 2.2-1.4 3A10 10 0 1 0 12 2Z"/></svg>
      </button>
    </div>`;

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-share-platform],[data-platform]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const platform = button.dataset.sharePlatform || button.dataset.platform;
    const url = button.dataset.shareUrl || portfolioUrl();
    const title = button.dataset.shareTitle || document.title;
    if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer,width=680,height=520');
      return;
    }
    if (platform === 'pinterest') {
      window.open(`https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(title)}`, '_blank', 'noopener,noreferrer,width=680,height=520');
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ title, text: title, url });
        showShareToast(`Shared on ${platform === 'instagram' ? 'Instagram' : 'Behance'}`);
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    await copyShareLink(url);
    showShareToast('Link copied — paste it to share');
    const platformUrl = platform === 'instagram' ? 'https://www.instagram.com/' : 'https://www.behance.net/';
    window.open(platformUrl, '_blank', 'noopener,noreferrer');
  });

  const prepareImage = (image) => {
    if (image.dataset.motionPrepared) return;
    image.dataset.motionPrepared = 'true';
    if (image.complete) image.classList.add('image-loaded');
    else {
      image.classList.add('image-loading');
      image.addEventListener('load', () => {
        image.classList.remove('image-loading');
        image.classList.add('image-loaded');
      }, { once: true });
      image.addEventListener('error', () => image.classList.remove('image-loading'), { once: true });
    }
  };
  document.querySelectorAll('img').forEach(prepareImage);
  new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
    if (!(node instanceof Element)) return;
    if (node.matches('img')) prepareImage(node);
    node.querySelectorAll?.('img').forEach(prepareImage);
  }))).observe(document.body, { childList: true, subtree: true });

  document.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.body.classList.add('section-transition');
    setTimeout(() => document.body.classList.remove('section-transition'), 320);
  }));

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preloader = $('#pagePreloader');
  if (preloader) {
    window.addEventListener('load', () => setTimeout(() => preloader.classList.add('loaded'), 500), { once: true });
  }
  if (!reducedMotion) {
    const progress = $('#scrollProgress');
    window.addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const ratio = max > 0 ? scrollY / max : 0;
      progress?.style.setProperty('--scroll-progress', `${Math.max(0, Math.min(100, ratio * 100))}%`);
      document.documentElement.style.setProperty('--parallax-y', `${Math.min(16, scrollY * -.012)}px`);
    }, { passive: true });

    if (matchMedia('(pointer:fine)').matches) {
      document.querySelectorAll('.btn,.nav-links a,.login-button,.resume-button,.project-filter').forEach((button) => {
        button.addEventListener('mousemove', (event) => {
          const rect = button.getBoundingClientRect();
          const x = event.clientX - (rect.left + rect.width / 2);
          const y = event.clientY - (rect.top + rect.height / 2);
          button.style.transform = `translate(${x * .08}px,${y * .08}px)`;
        });
        button.addEventListener('mouseleave', () => { button.style.transform = ''; });
      });
    }
  }

  /* ---------- theme ---------- */
  const root = document.documentElement;
  try { root.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) {}
  const themeDefaults = {
    pink: '#ee9ca9', charcoal: '#27282d', gray: '#f3f5f7',
    sky: '#b9d8e8', brown: '#cdb79e',
    background: 'light', text: 'dark', accent: 'pink'
  };
  function applyThemeColors(colors) {
    const backgrounds = { light:'#f3f5f7', pink:'#f7edef', dark:'#202126' };
    const textColors = { dark:'#27282d', gray:'#727782', pink:'#ee9ca9', sky:'#91baca' };
    const accentColors = { pink:'#ee9ca9', sky:'#91baca', brown:'#b99e82', charcoal:'#27282d' };
    root.dataset.theme = colors.background === 'dark' ? 'dark' : 'light';
    root.style.setProperty('--accent', accentColors[colors.accent] || accentColors.pink);
    root.style.setProperty('--accent-strong', accentColors[colors.accent] || accentColors.pink);
    root.style.setProperty('--ink', textColors[colors.text] || textColors.dark);
    root.style.setProperty('--muted', colors.text === 'gray' ? '#727782' : 'color-mix(in srgb,var(--ink) 68%,transparent)');
    root.style.setProperty('--bg', backgrounds[colors.background] || backgrounds.light);
    root.style.setProperty('--soft', (accentColors[colors.accent] || accentColors.pink) + '33');
    root.style.setProperty('--accent-ink', colors.accent === 'charcoal' ? '#ffffff' : '#27282d');
    root.style.setProperty('--sky', colors.sky);
    root.style.setProperty('--warm', colors.brown);
  }
  let themeColors = themeDefaults;
  try {
    themeColors = { ...themeDefaults, ...JSON.parse(localStorage.getItem('portfolioThemeColors') || '{}') };
  } catch (e) {}
  applyThemeColors(themeColors);

  const theme = document.createElement('div');
  theme.className = 'theme-panel';
  theme.hidden = true;
  const backgroundOptions = [['light','Light','☁️','#f3f5f7'],['pink','Light Pink','🌸','#f7edef'],['dark','Dark','🌙','#202126']];
  const textOptions = [['dark','Dark','','#27282d'],['gray','Light gray','','#727782'],['pink','Soft pink','','#ee9ca9'],['sky','Sky blue','','#91baca']];
  const accentOptions = [['pink','Soft pink','','#ee9ca9'],['sky','Sky blue','','#91baca'],['brown','Light brown','','#b99e82'],['charcoal','Charcoal','','#27282d']];
  const paletteOptions = (group, options) => options.map(([key,label,icon,color]) =>
    `<button type="button" class="theme-color-option ${themeColors[group] === key ? 'active' : ''}" data-theme-group="${group}" data-theme-key="${key}" title="${label}">
      <span class="theme-color-dot" aria-hidden="true" style="background:${color}">${group === 'background' && icon ? icon : ''}</span><span class="theme-color-name">${label}</span>
    </button>`).join('');
  theme.innerHTML = `<div class="theme-panel-head"><h3>Customize theme</h3><button type="button" class="theme-panel-close" id="themeCloseTop" aria-label="Close">×</button></div>
    <div class="theme-section"><h4>🖼️ <span>BACKGROUND</span></h4><div class="theme-color-options">${paletteOptions('background', backgroundOptions)}</div>
      <label class="theme-range">Surface opacity <output id="surfaceOpacityValue">${localStorage.getItem('portfolioSurfaceOpacity') || 100}%</output><input type="range" id="surfaceOpacity" min="70" max="100" value="${localStorage.getItem('portfolioSurfaceOpacity') || 100}"></label>
      <label class="theme-toggle"><span>Gradient</span><input type="checkbox" id="gradientEnabled" ${localStorage.getItem('portfolioGradient') !== 'false' ? 'checked' : ''}><i></i></label>
    </div>
    <div class="theme-section"><h4>🔤 <span>TEXT</span></h4><label class="theme-section-label">Text color</label><div class="theme-color-options">${paletteOptions('text', textOptions)}</div></div>
    <div class="theme-section"><h4>⭐ <span>ICONS / ACCENTS</span></h4><label class="theme-section-label">Icon & accent color</label><div class="theme-color-options">${paletteOptions('accent', accentOptions)}</div></div>
    <div class="theme-actions"><button type="button" class="btn ghost" id="themeReset">Reset</button><button type="button" class="btn" id="themeClose">Done</button></div>`;
  document.body.appendChild(theme);
  function saveThemeColors() {
    try { localStorage.setItem('portfolioThemeColors', JSON.stringify(themeColors)); } catch (e) {}
  }
  theme.querySelectorAll('[data-theme-group]').forEach((button) => button.addEventListener('click', () => {
    themeColors[button.dataset.themeGroup] = button.dataset.themeKey;
    button.parentElement.querySelectorAll('[data-theme-group]').forEach((option) => option.classList.toggle('active', option === button));
    applyThemeColors(themeColors); saveThemeColors();
  }));
  const opacity = $('#surfaceOpacity');
  opacity.addEventListener('input', () => {
    root.style.setProperty('--surface-alpha', opacity.value + '%');
    $('#surfaceOpacityValue').textContent = opacity.value + '%';
    try { localStorage.setItem('portfolioSurfaceOpacity', opacity.value); } catch (e) {}
  });
  opacity.dispatchEvent(new Event('input'));
  $('#gradientEnabled').addEventListener('change', (e) => {
    root.style.setProperty('--gradient-enabled', e.target.checked ? '1' : '0');
    try { localStorage.setItem('portfolioGradient', e.target.checked); } catch (e) {}
  });
  if (localStorage.getItem('portfolioGradient') === 'false') root.style.setProperty('--gradient-enabled','0');
  $('#themeReset').addEventListener('click', () => {
    themeColors = { ...themeDefaults }; applyThemeColors(themeColors); saveThemeColors();
    theme.querySelectorAll('[data-theme-group]').forEach((button) => button.classList.toggle('active', button.dataset.themeKey === themeColors[button.dataset.themeGroup]));
    opacity.value = '100';
    opacity.dispatchEvent(new Event('input'));
    $('#gradientEnabled').checked = true;
    $('#gradientEnabled').dispatchEvent(new Event('change'));
    try { localStorage.removeItem('portfolioGradient'); } catch (e) {}
  });
  $('#themeClose').onclick = () => (theme.hidden = true);
  $('#themeCloseTop').onclick = () => (theme.hidden = true);
  $('#theme').addEventListener('click', (e) => {
    e.preventDefault();
    theme.hidden = !theme.hidden;
  });

  /* ---------- mobile menu ---------- */
  const burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });

  /* ---------- render ---------- */
  function render(d) {
    const p = d.profile || {};
    const name = p.full_name || 'Your Name';
    document.title = name + ' | Digital Portfolio';
    $('#brandName').textContent = name;
    const resumeLink = $('#resumeLink');
    if (p.resume_url) {
      resumeLink.href = safeUrl(p.resume_url);
      resumeLink.target = '_blank';
      resumeLink.rel = 'noopener';
    } else {
      resumeLink.href = '#about';
      resumeLink.removeAttribute('target');
      resumeLink.removeAttribute('rel');
    }
    const heroName = $('#heroName');
    const nameParts = name.trim().split(/\s+/);
    const nameLines = nameParts.length > 2
      ? [nameParts.slice(0, -1).join(' '), nameParts[nameParts.length - 1]]
      : [name];
    heroName.innerHTML = 'Hi, I\'m <em>' + nameLines.map(esc).join('<br>') + '</em>';
    $('#heroTitle').textContent = 'BS Entertainment and Multimedia Computing Student';
    $('#heroTag').textContent = 'Creative. Curious. Always building something new.';
    $('#servicesHeading').textContent = p.services_heading || 'How I can help';
    $('#servicesSubtitle').textContent = p.services_subtitle || 'Ways we can work together on your next idea.';
    $('#aboutPhoto').innerHTML = p.photo
      ? `<img src="${imgSrc(p.photo)}" alt="Portrait of ${esc(name)}">`
      : `<span class="initials">${esc(name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</span>`;
    $('#aboutDegree').textContent = p.title || 'BSEMC Student';
    $('#aboutLocation').textContent = p.location || 'Philippines';

    const aboutResume = $('#aboutResumeLink');
    if (p.resume_url) {
      aboutResume.href = safeUrl(p.resume_url);
      aboutResume.target = '_blank';
      aboutResume.rel = 'noopener';
      aboutResume.removeAttribute('download');
    } else {
      aboutResume.href = '#contact';
      aboutResume.removeAttribute('target');
      aboutResume.removeAttribute('rel');
    }

    const fact = (k, v) => (v ? `<li><b>${k}</b><span>${v}</span></li>` : '');

    const factsHtml = [
      p.location ? `<li><span>Location</span><strong>${esc(p.location)}</strong></li>` : '',
      p.birthday ? `<li><span>Birthday</span><strong>${esc(p.birthday)}</strong></li>` : '',
      p.email ? `<li><span>Email</span><strong>${esc(p.email)}</strong></li>` : ''
    ].join('');
    const aboutTabs = {
      story: esc(p.bio || `Hi! I'm ${name}, a beginner graphic designer and student. I love making posters, simple designs, and creative visuals. I am still learning, but I always do my best. I'm excited to practice, grow my skills, and create nice designs!`),
      work: esc(p.title || 'Graphic design, multimedia projects, and creative digital work') + (p.tagline ? `<br><br>${esc(p.tagline)}` : ''),
      facts: factsHtml ? `<ul class="about-facts">${factsHtml}</ul>` : '<p>No quick facts have been added yet.</p>'
    };
    const drawAboutTab = (tab) => {
      const panel = $('#aboutTabPanel');
      panel.style.opacity = '0';
      panel.style.transform = 'translateY(5px)';
      setTimeout(() => {
        panel.innerHTML = aboutTabs[tab];
        panel.style.opacity = '1';
        panel.style.transform = 'none';
      }, 120);
    };
    document.querySelectorAll('[data-about-tab]').forEach((button) => {
      button.onclick = () => {
        document.querySelectorAll('[data-about-tab]').forEach((tab) => {
          const active = tab === button;
          tab.classList.toggle('active', active);
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        drawAboutTab(button.dataset.aboutTab);
      };
    });
    drawAboutTab('story');

    $('#education-list').innerHTML = (d.education || []).map((e) => `
      <li><span class="when">${esc(e.years)}</span><strong>${esc(e.school)}</strong>
      <span class="meta">${esc(e.level)}${e.course ? ' · ' + esc(e.course) : ''}</span><p>${esc(e.details || 'Foundation for continued learning and growth.')}</p></li>`).join('') || '<li class="empty">No education added yet.</li>';

    // skills grouped by category
    const groups = {};
    (d.skills || []).forEach((s) => (groups[s.category] ||= []).push(s));
    $('#skills-list').innerHTML = Object.entries(groups).map(([cat, list]) => `
      <div class="skill-group"><h3>${esc(cat)}</h3>${list.map((s) => `
        <div class="skill"><div class="skill-top"><span>${esc(s.name)}</span><span>${+s.level}%</span></div>
        <div class="bar"><i data-w="${Math.min(100, +s.level)}"></i></div></div>`).join('')}</div>`).join('') || '<p class="empty">No skills added yet.</p>';

    const standaloneProjects = (d.projects || []).filter((pr) => pr.folder_id == null);
    const projectCards = standaloneProjects.map((pr) => `
      <article class="card" id="project-${pr.id}" data-category="${esc((pr.tech || 'Other').split(',')[0].trim() || 'Other')}">
        <div class="thumb ${pr.image && !pr.video ? 'zoom' : ''}" data-overlay="${esc(pr.title)}">${pr.video
          ? `<video controls preload="metadata" src="${imgSrc(pr.video)}" aria-label="${esc(pr.title)} video"></video>`
          : pr.image ? `<img loading="lazy" src="${imgSrc(pr.image)}" alt="${esc(pr.title)}">`
            : esc((pr.title || '?')[0])}</div>
        <div class="body"><span class="meta">${esc((pr.tech || 'Other').split(',')[0].trim() || 'Other')}</span><h3>${esc(pr.title)}</h3>
        <div class="tags">${(pr.tech || '').split(',').filter((t) => t.trim()).map((t) => `<span class="tag">${esc(t.trim())}</span>`).join('')}</div>
        ${(pr.image || pr.video) ? `<button type="button" class="more project-view-button" data-project-view="${pr.id}" data-media-type="${pr.video ? 'video' : 'image'}" data-media-src="${esc(pr.video || pr.image)}">View project →</button>` : ''}
        ${pr.link && pr.link !== '#' ? `<a class="more" href="${safeUrl(pr.link)}" target="_blank" rel="noopener">View project →</a>` : ''}
        ${shareControls(pr.title, portfolioUrl() + '#project-' + pr.id)}</div>
      </article>`).join('');

    const folderCards = (d.folders || []).map((folder) => {
      const folderItem = folder.items && folder.items.length ? folder.items[0] : null;
      const cover = (folder.media && folder.media.length ? folder.media[0] : null)
        || (folderItem ? {
          media_type: folderItem.video ? 'video' : 'image',
          path: folderItem.video || folderItem.image
        } : null);
      const coverHtml = cover
        ? (cover.media_type === 'video'
          ? `<video controls preload="metadata" src="${imgSrc(cover.path)}" aria-label="${esc(folder.name)}"></video>`
          : `<img loading="lazy" src="${imgSrc(cover.path)}" alt="${esc(folder.name)}">`)
        : `<span class="folder-cover-icon" aria-hidden="true">📁</span>`;
      return `<article class="card folder-card" id="folder-${folder.id}" data-folder-id="${folder.id}" data-category="${esc(folder.project_title || 'Other')}" tabindex="0" role="button" aria-label="Open ${esc(folder.name)} folder">
        <div class="thumb ${cover && cover.media_type === 'image' ? 'zoom' : ''}" data-overlay="${esc(folder.name)}">${coverHtml}</div>
        <div class="body"><span class="meta">${esc(folder.project_title)}</span><h3>${esc(folder.name)}</h3>
        <p>${folder.media.length} media file${folder.media.length === 1 ? '' : 's'}${folder.items.length ? ` · ${folder.items.length} project item${folder.items.length === 1 ? '' : 's'}` : ''}</p>
        <button type="button" class="more folder-open-button" data-folder-id="${folder.id}">Open folder →</button>
        ${shareControls(folder.name, portfolioUrl() + '#folder-' + folder.id)}</div>
      </article>`;
    }).join('');

    const projectList = $('#projects-list');
    projectList.removeAttribute('style');
    projectList.classList.remove('detail-open');
    const projectCardMarkup = folderCards + projectCards;
    projectList.innerHTML = projectCardMarkup || '<p class="empty">No projects or folders added yet.</p>';

    const projectPageSize = 6;
    let projectPage = 1;
    let projectFilter = 'All';
    const projectPagination = $('#projectPagination');

    const renderProjectPage = () => {
      const cards = [...projectList.querySelectorAll(':scope > [data-category]')];
      const visibleCards = cards.filter((card) => projectFilter === 'All' || card.dataset.category === projectFilter);
      const pageCount = Math.max(1, Math.ceil(visibleCards.length / projectPageSize));
      projectPage = Math.min(projectPage, pageCount);
      cards.forEach((card) => { card.hidden = true; });
      visibleCards.slice((projectPage - 1) * projectPageSize, projectPage * projectPageSize).forEach((card) => { card.hidden = false; });

      if (!projectPagination) return;
      projectPagination.innerHTML =
        `<button type="button" class="project-page-button" data-project-page="previous" ${projectPage === 1 ? 'disabled' : ''}>Previous</button>` +
        Array.from({ length: pageCount }, (_, index) => {
          const page = index + 1;
          return `<button type="button" class="project-page-button ${page === projectPage ? 'active' : ''}" data-project-page="${page}" aria-label="Page ${page}" ${page === projectPage ? 'aria-current="page"' : ''}>${page}</button>`;
        }).join('') +
        `<button type="button" class="project-page-button" data-project-page="next" ${projectPage === pageCount ? 'disabled' : ''}>Next</button>`;
    };

    const projectFilters = $('#projectFilters');
    if (projectFilters) {
      const categories = ['All', ...new Set([...projectList.querySelectorAll('[data-category]')].map((card) => card.dataset.category).filter(Boolean))];
      projectFilters.innerHTML = categories.map((category, index) => `<button type="button" class="project-filter ${index === 0 ? 'active' : ''}" data-project-filter="${esc(category)}">${esc(category)}</button>`).join('');
      projectFilters.onclick = (event) => {
        const button = event.target.closest('[data-project-filter]');
        if (!button) return;
        projectFilters.querySelectorAll('[data-project-filter]').forEach((item) => item.classList.toggle('active', item === button));
        projectFilter = button.dataset.projectFilter;
        projectPage = 1;
        renderProjectPage();
      };
    }
    if (projectPagination) {
      projectPagination.onclick = (event) => {
        const button = event.target.closest('[data-project-page]');
        if (!button || button.disabled) return;
        const value = button.dataset.projectPage;
        const cards = [...projectList.querySelectorAll(':scope > [data-category]')];
        const visibleCount = cards.filter((card) => projectFilter === 'All' || card.dataset.category === projectFilter).length;
        const pageCount = Math.max(1, Math.ceil(visibleCount / projectPageSize));
        if (value === 'previous') projectPage = Math.max(1, projectPage - 1);
        else if (value === 'next') projectPage = Math.min(pageCount, projectPage + 1);
        else projectPage = Number(value);
        renderProjectPage();
      };
    }
    renderProjectPage();

    projectList.onclick = (e) => {
      const projectView = e.target.closest('[data-project-view]');
      if (projectView) {
        openProjectLightbox(projectView.dataset.mediaSrc, projectView.dataset.mediaType);
        return;
      }
      const button = e.target.closest('[data-folder-id]');
      if (!button) return;
      const folder = (d.folders || []).find((item) => item.id == button.dataset.folderId);
      if (!folder) return;
      const folderMediaCards = (folder.media || []).map((item) => ({
        title: item.title || item.original_name,
        description: item.description || '',
        tools: item.tools || '',
        year: item.year || '',
        html: item.media_type === 'video'
          ? `<video controls preload="metadata" src="${imgSrc(item.path)}" aria-label="${esc(item.original_name)}"></video>`
          : `<img class="zoom-folder-image" loading="lazy" src="${imgSrc(item.path)}" alt="${esc(item.original_name)}">`
      }));
      const folderItemCards = (folder.items || []).map((item) => ({
        title: item.title,
        html: item.video
          ? `<video controls preload="metadata" src="${imgSrc(item.video)}" aria-label="${esc(item.title)}"></video>`
          : item.image ? `<img class="zoom-folder-image" loading="lazy" src="${imgSrc(item.image)}" alt="${esc(item.title)}">`
          : `<div class="folder-text-preview">${esc((item.title || '?')[0])}</div>`
      }));
      const folderCardsPageItems = [...folderMediaCards, ...folderItemCards];
      const folderFeaturedItem = folderCardsPageItems[0] || null;
      const folderGridItems = folderCardsPageItems.slice(1);
      projectList.classList.add('detail-open');
      projectList.style.display = 'grid';
      projectList.style.columns = 'auto';
      projectList.style.gridTemplateColumns = 'minmax(0, 1fr)';
      projectList.style.columnGap = '0';
      if (projectPagination) projectPagination.hidden = true;
      projectList.innerHTML = `<div class="folder-detail" id="folder-detail-${folder.id}">
        <nav class="folder-breadcrumb" aria-label="Breadcrumb">
          <a href="#home">Home</a><span class="breadcrumb-separator" aria-hidden="true">→</span>
          <a href="#projects">Projects</a><span class="breadcrumb-separator" aria-hidden="true">→</span>
          <span aria-current="page">${esc(folder.project_title || folder.name)}</span>
        </nav>
        <div class="folder-featured">${folderFeaturedItem ? folderFeaturedItem.html : '<div class="folder-text-preview">No featured media</div>'}</div>
        <div class="folder-detail-header">
          <button type="button" class="btn ghost folder-back" id="backToFolders">← Back to folder</button>
          <div class="folder-detail-title"><span class="meta">${esc(folder.project_title)}</span><h3>${esc(folder.name)}</h3></div>
        </div>
        <div class="folder-gallery" id="folderGallery"></div>
        <nav class="folder-pagination" id="folderPagination" aria-label="Folder media pages"></nav>
        <div class="folder-detail-footer">${shareControls(folder.name, portfolioUrl() + '#folder-' + folder.id, 'folder-detail-share')}</div>
      </div>`;
      const folderGallery = $('#folderGallery');
      const folderPagination = $('#folderPagination');
      const folderPageSize = 6;
      let folderPage = 1;
      const renderFolderPage = () => {
        const pageCount = Math.max(1, Math.ceil(folderGridItems.length / folderPageSize));
        folderPage = Math.min(folderPage, pageCount);
        const start = (folderPage - 1) * folderPageSize;
        const pageItems = folderGridItems.slice(start, start + folderPageSize);
        folderGallery.innerHTML = pageItems.length
          ? pageItems.map((item) => `<article class="folder-media-card">${item.html}<div class="folder-media-meta"><strong>${esc(item.title)}</strong>${item.description ? `<p>${esc(item.description)}</p>` : ''}${item.tools ? `<small>Tools: ${esc(item.tools)}</small>` : ''}${item.year ? `<small>Year: ${esc(item.year)}</small>` : ''}</div></article>`).join('')
          : '<p class="empty">This folder is empty.</p>';
        if (folderGridItems.length <= folderPageSize) {
          folderPagination.innerHTML = '';
          return;
        }
        folderPagination.innerHTML =
          `<button type="button" class="folder-page-button" data-folder-page="previous" ${folderPage === 1 ? 'disabled' : ''}>Previous</button>` +
          Array.from({ length: pageCount }, (_, index) => {
            const page = index + 1;
            return `<button type="button" class="folder-page-button ${page === folderPage ? 'active' : ''}" data-folder-page="${page}" aria-label="Page ${page}" ${page === folderPage ? 'aria-current="page"' : ''}>${page}</button>`;
          }).join('') +
          `<button type="button" class="folder-page-button" data-folder-page="next" ${folderPage === pageCount ? 'disabled' : ''}>Next</button>`;
      };
      folderPagination.onclick = (event) => {
        const button = event.target.closest('[data-folder-page]');
        if (!button || button.disabled) return;
        const value = button.dataset.folderPage;
        const pageCount = Math.max(1, Math.ceil(folderGridItems.length / folderPageSize));
        if (value === 'previous') folderPage = Math.max(1, folderPage - 1);
        else if (value === 'next') folderPage = Math.min(pageCount, folderPage + 1);
        else folderPage = Number(value);
        renderFolderPage();
      };
      renderFolderPage();
      $('#backToFolders').onclick = () => {
        projectList.classList.remove('detail-open');
        projectList.removeAttribute('style');
        render(d);
      };
    };
    projectList.onkeydown = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-folder-id].folder-card')) {
        e.preventDefault();
        e.target.querySelector('[data-folder-id].folder-open-button')?.click();
      }
    };

    if (location.hash.startsWith('#folder-')) {
      const sharedFolderId = location.hash.slice('#folder-'.length);
      const sharedCard = projectList.querySelector(`[data-folder-id="${sharedFolderId}"]`);
      if (sharedCard) setTimeout(() => sharedCard.click(), 180);
    }
    if (location.hash.startsWith('#project-')) {
      const sharedProjectId = location.hash.slice('#project-'.length);
      const sharedCard = projectList.querySelector(`#project-${sharedProjectId}`);
      const viewButton = sharedCard?.querySelector('[data-project-view]');
      if (viewButton) setTimeout(() => viewButton.click(), 180);
    }

    // services
    const serviceIcons = {
      design: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/><path d="m13.5 6.5 4 4"/>',
      research: '<circle cx="11" cy="11" r="6"/><path d="m16 16 5 5"/><path d="M11 8v6m-3-3h6"/>',
      support: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-2.6V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L7.6 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 6.4 14H6v-2.6h.4A1.7 1.7 0 0 0 8 10.4a1.7 1.7 0 0 0-.3-1.9L7.6 8.4l1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 12.4 5V4.8H15V5a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9A1.7 1.7 0 0 0 21 11.4h.2V14H21a1.7 1.7 0 0 0-1.6 1Z"/>',
      system: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h.01M11 15h6"/>',
      uiux: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11m4-7h5m-5 4h5"/>',
      web: '<path d="m8 9-4 3 4 3m8-6 4 3-4 3m-3-9-2 12"/>',
      mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
      api: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="m9 10-2 2 2 2m6-4 2 2-2 2M13 9l-2 6"/>',
      code: '<path d="m8 9-4 3 4 3m8-6 4 3-4 3m-3-9-2 12"/>',
      server: '<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/><path d="M8 7h.01M8 17h.01"/>'
    };
    const ach = d.achievements || [];
    $('#ach-list').innerHTML = ach.map((a, i) => `
      <article class="service-card">
        ${a.image ? `<img class="service-featured-image" loading="lazy" src="${imgSrc(a.image)}" alt="${esc(a.title)}">` : ''}
        <div class="service-card-top">
          <span class="service-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${serviceIcons[a.icon] || serviceIcons.code}</svg></span>
          <span class="service-number">${String(i + 1).padStart(2, '0')}</span>
        </div>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.description)}</p>
      </article>`).join('') || '<p class="empty">No services added yet.</p>';

    const reviews = d.experiences || [];
    let reviewIndex = 0;
    const rating = (value) => {
      const count = Math.max(1, Math.min(5, Math.round(Number(value) || 5)));
      return '<span aria-label="' + count + ' out of 5 stars">' + '★'.repeat(count) + '<span class="stars-empty">' + '☆'.repeat(5 - count) + '</span></span>';
    };
    if (reviews.length) {
      const average = reviews.reduce((sum, review) => sum + (Math.max(1, Math.min(5, Number(review.rating) || 5))), 0) / reviews.length;
      $('#reviews-summary').innerHTML = `<strong>${average.toFixed(1)}</strong><div><div class="summary-stars">${rating(average)}</div><span>Based on ${reviews.length} review${reviews.length === 1 ? '' : 's'}</span></div>`;
    } else {
      $('#reviews-summary').innerHTML = '<span class="empty">No reviews added yet.</span>';
    }
    const drawReviews = () => {
      $('#exp-list').innerHTML = reviews.length ? reviews.map((review, i) => {
        const position = (i - reviewIndex + reviews.length) % reviews.length;
        const visibleClass = position === 0 ? 'is-active' : position === 1 ? 'is-next' : position === reviews.length - 1 ? 'is-prev' : 'is-hidden';
        return `<article class="review-card ${visibleClass}">
          <div class="review-stars">${rating(review.rating)}</div>
          <blockquote>“${esc(review.description)}”</blockquote>
          <div class="review-client"><strong>${esc(review.role)}</strong><span>${esc(review.organization)}${review.period ? ' · ' + esc(review.period) : ''}</span></div>
        </article>`;
      }).join('') : '';
      $('#reviewDots').innerHTML = reviews.map((_, i) => `<button type="button" class="${i === reviewIndex ? 'active' : ''}" data-review="${i}" aria-label="Show review ${i + 1}" ${i === reviewIndex ? 'aria-current="true"' : ''}></button>`).join('');
    };
    $('#reviewPrev').onclick = () => { if (!reviews.length) return; reviewIndex = (reviewIndex - 1 + reviews.length) % reviews.length; drawReviews(); };
    $('#reviewNext').onclick = () => { if (!reviews.length) return; reviewIndex = (reviewIndex + 1) % reviews.length; drawReviews(); };
    $('#reviewDots').onclick = (e) => { const dot = e.target.closest('[data-review]'); if (!dot) return; reviewIndex = Number(dot.dataset.review); drawReviews(); };
    drawReviews();
    document.querySelectorAll('[data-share-url=""]').forEach((button) => button.dataset.shareUrl = portfolioUrl());

    $('#contact-info').innerHTML = fact('Email', p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : '') + fact('Phone', esc(p.phone)) + fact('Location', esc(p.location));
    $('#socials').innerHTML = [['Facebook', p.facebook], ['GitHub', p.github], ['LinkedIn', p.linkedin]]
      .filter(([, u]) => u).map(([n, u]) => `<a href="${safeUrl(u)}" target="_blank" rel="noopener">${n}</a>`).join('');

    observe();
  }

  /* ---------- animations ---------- */
  function initSplitText() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const textNodes = [];
    document.querySelectorAll('header,main,footer').forEach((container) => {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!node.nodeValue.trim() || !parent || parent.closest('script,style,svg,noscript,template,[hidden],[aria-hidden="true"],button[aria-label],.split-word')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      while (walker.nextNode()) textNodes.push(walker.currentNode);
    });
    if (!textNodes.length) return;

    const splitObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('split-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.24, rootMargin: '0px 0px -8% 0px' });
    const containers = new Set();
    const wordIndexes = new Map();
    textNodes.forEach((textNode) => {
      const parent = textNode.parentElement;
      const fragment = document.createDocumentFragment();
      const wordIndex = wordIndexes.get(parent) || 0;
      let nextWordIndex = wordIndex;
      textNode.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.appendChild(document.createTextNode(part));
        } else {
          const word = document.createElement('span');
          word.className = 'split-word';
          word.style.setProperty('--word-index', nextWordIndex++);
          word.textContent = part;
          fragment.appendChild(word);
        }
      });
      wordIndexes.set(parent, nextWordIndex);
      parent.classList.add('split-ready');
      parent.classList.remove('split-visible');
      textNode.replaceWith(fragment);
      containers.add(parent);
    });
    containers.forEach((container) => splitObserver.observe(container));
  }

  function initTiltCards() {
    if (matchMedia('(pointer:fine)').matches === false || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.cards .card,.service-card,.review-card').forEach((card) => {
      if (card.dataset.tiltReady === 'true') return;
      card.dataset.tiltReady = 'true';
      card.classList.add('tilt-card');
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        card.classList.add('tilt-moving');
        card.style.setProperty('--glare-x', `${x * 100}%`);
        card.style.setProperty('--glare-y', `${y * 100}%`);
        const rotateY = (x - .5) * 7;
        const rotateX = (.5 - y) * 6;
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('tilt-moving');
        card.style.transform = '';
        card.style.setProperty('--glare-x', '50%');
        card.style.setProperty('--glare-y', '50%');
      });
    });
  }

  function observe() {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      en.target.querySelectorAll('.bar i').forEach((b) => (b.style.width = b.dataset.w + '%'));
      io.unobserve(en.target);
    }), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((s) => io.observe(s));

    const links = [...document.querySelectorAll('nav a')];
    const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section').forEach((s) => spy.observe(s));

    if (location.hash) {
      const hashTarget = document.querySelector(location.hash);
      if (hashTarget) setTimeout(() => hashTarget.scrollIntoView({ behavior: 'smooth', block: 'center' }), 180);
    }

    initSplitText();
    initTiltCards();
    const revealObserver = new MutationObserver(() => {
      initSplitText();
      initTiltCards();
    });
    revealObserver.observe(document.querySelector('main'), { childList: true, subtree: true });
    revealObserver.observe(document.querySelector('footer'), { childList: true, subtree: true });

  }

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox');
  const openProjectLightbox = (src, type) => {
    if (!lb || !src) return;
    const lbImg = lb.querySelector('img');
    const lbVideo = lb.querySelector('video');
    lbImg.hidden = type !== 'image';
    lbVideo.hidden = type !== 'video';
    lbImg.src = type === 'image' ? imgSrc(src) : '';
    lbVideo.src = type === 'video' ? imgSrc(src) : '';
    if (type === 'video') lbVideo.load();
    lb.hidden = false;
  };
  document.addEventListener('click', (e) => {
    const img = e.target.closest('.thumb.zoom img');
    const folderImg = e.target.closest('.zoom-folder-image');
    const video = e.target.closest('.thumb video');
    const image = img || folderImg;
    if (image) {
      const lbImg = lb.querySelector('img');
      const lbVideo = lb.querySelector('video');
      lbVideo.hidden = true;
      lbVideo.pause();
      lbImg.hidden = false;
      lbImg.src = image.src;
      lb.hidden = false;
    }
    else if (video) {
      openProjectLightbox(video.currentSrc || video.src, 'video');
    }
    else if (e.target.closest('#lightbox')) {
      lb.querySelector('video')?.pause();
      lb.hidden = true;
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.hidden = true; });

  /* ---------- contact form ---------- */
  $('#contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#formMsg'), f = e.target;
    msg.className = 'form-msg'; msg.textContent = 'Sending…';
    try {
      const res = await fetch('api/contact.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Failed');
      msg.className = 'form-msg ok'; msg.textContent = 'Thank you! Your message was sent.'; f.reset();
    } catch (err) {
      msg.className = 'form-msg err'; msg.textContent = err.message || 'Could not send. Please try again.';
    }
  });

  /* ---------- load data ---------- */
  fetch('api/portfolio.php')
    .then((r) => { if (!r.ok) throw new Error('db'); return r.json(); })
    .then(render)
    .catch(() => {
      // Fallback so the page is never blank (shown when PHP/MySQL isn't running)
      render({
        profile: {
          full_name: 'Joey Mae Romelo',
          title: 'BS Entertainment and Multimedia Computing Student',
          tagline: 'Creative. Curious. Always building something new.',
          bio: 'I am a student of Entertainment and Multimedia Computing who enjoys combining technology and creativity through design, development, and multimedia projects.',
          email: 'romelojoeymae94@gmail.com',
          phone: '09543193973',
          location: 'Philippines',
          birthday: 'October 16, 2005'
        },
        education: [
          { level: 'College', school: 'State University of Northern Negros', course: 'Bachelor of Science in Entertainment and Multimedia Computing', years: '2023 - Present', details: 'Focus on game development, multimedia design, animation, and web technologies.' },
          { level: 'Senior High School', school: 'Sagay City Senior High School', course: 'General Academic Strand', years: '2021 - 2023', details: 'Graduated with honors.' },
          { level: 'Junior High School', school: 'Sagay National High School', course: 'Secondary Education', years: '2017 - 2021', details: 'Graduated with honors.' },
          { level: 'Elementary', school: 'Raynor D. Mesa Elementary School', course: 'Primary Education', years: '2011 - 2017', details: 'Foundation of learning and values.' }
        ],
        skills: [
          { category: 'Technology', name: 'Microsoft Office', level: 90 },
          { category: 'Creativity', name: 'Graphic Design', level: 80 },
          { category: 'Creativity', name: 'Video Editing', level: 40 },
          { category: 'Creativity', name: '2D / 3D Animation', level: 65 },
          { category: 'Communication', name: 'Public Speaking', level: 70 },
          { category: 'Communication', name: 'Teamwork & Collaboration', level: 90 },
          { category: 'Personal', name: 'Time Management', level: 80 },
          { category: 'Personal', name: 'Problem Solving', level: 85 }
        ],
        projects: [],
        achievements: [
          { title: 'Graphic Design', description: 'Creating visually compelling designs including logos, posters, brochures, social media graphics, branding materials, and promotional campaigns.', icon: 'design', image: '' },
          { title: 'Portfolio & Information Systems', description: 'Creating custom management information systems, portfolio websites, dashboards, and enterprise applications.', icon: 'system', image: '' },
          { title: 'UI/UX Design', description: 'Designing intuitive and beautiful user interfaces with focus on user experience.', icon: 'uiux', image: '' },
          { title: 'Web Development', description: 'Building responsive and modern web applications using the latest technologies.', icon: 'web', image: '' }
        ],
        experiences: []
      });
    });
})();
