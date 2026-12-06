(function () {
  'use strict';
  window.HendrickTemplateRenderers = window.HendrickTemplateRenderers || {};
  const esc = (s) => window.HendrickApp.escapeHtml(s);
  const br = (s) => window.HendrickApp.nl2br(s);
  const dr = (s, e, c) => window.HendrickApp.dateRange(s, e, c);
  function section(title, inner) { return `<section class="cv-section"><h2 class="cv-section__title">${esc(title)}</h2>${inner}</section>`; }

  function render(cv) {
    const p = cv.personal; const vis = cv.sectionVisibility;
    const contactParts = [p.email, p.phone, p.location].filter(Boolean);
    let html = `<div class="cv-template cv-template--corporate"><header class="cv-band"><h1 class="cv-name">${esc(p.fullName) || 'Your Name'}</h1>${contactParts.length ? `<p class="cv-contact">${contactParts.map(esc).join(' · ')}</p>` : ''}</header><div class="cv-body">`;
    if (vis.summary && cv.summary.trim()) html += section('Professional Summary', `<p class="cv-paragraph">${br(cv.summary)}</p>`);
    if (vis.experience && cv.experience.length) html += section('Work Experience', cv.experience.map((e) => `<div class="cv-entry"><div class="cv-entry__head"><h3 class="cv-entry__title">${esc(e.jobTitle) || 'Job Title'}</h3><span class="cv-entry__dates">${esc(dr(e.startDate, e.endDate, e.current))}</span></div><div class="cv-entry__sub">${esc(e.company)}</div>${e.responsibilities ? `<p class="cv-paragraph">${br(e.responsibilities)}</p>` : ''}</div>`).join(''));
    if (vis.education && cv.education.length) html += section('Education', cv.education.map((e) => `<div class="cv-entry"><div class="cv-entry__head"><h3 class="cv-entry__title">${esc(e.qualification) || 'Qualification'}</h3><span class="cv-entry__dates">${esc(dr(e.startDate, e.endDate, false))}</span></div><div class="cv-entry__sub">${esc(e.institution)}${e.field ? ' · ' + esc(e.field) : ''}</div></div>`).join(''));
    if (vis.skills) { const s = cv.skills; const rows = []; if (s.technical.length) rows.push(['Technical', s.technical]); if (s.interpersonal.length) rows.push(['Interpersonal', s.interpersonal]); if (s.industry.length) rows.push(['Industry', s.industry]); if (rows.length) html += section('Skills', rows.map(([label, arr]) => `<div class="cv-skill-group"><span class="cv-skill-label">${esc(label)}:</span><span class="cv-skill-list">${arr.map(esc).join(', ')}</span></div>`).join('')); }
    html += `</div></div>`; return html;
  }
  window.HendrickTemplateRenderers.corporate = render;
})();
