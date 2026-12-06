(function () {
  'use strict';
  window.HendrickTemplateRenderers = window.HendrickTemplateRenderers || {};
  const esc = (s) => window.HendrickApp.escapeHtml(s);
  const br = (s) => window.HendrickApp.nl2br(s);
  const dr = (s, e, c) => window.HendrickApp.dateRange(s, e, c);
  const href = (u) => window.HendrickApp.safeHref(u);

  function section(title, inner) { return `<section class="cv-section"><h2 class="cv-section__title">${esc(title)}</h2>${inner}</section>`; }
  function linkTag(url) { if (!url) return ''; return `<a href="${esc(href(url))}" target="_blank" rel="noopener">${esc(url)}</a>`; }

  function render(cv) {
    const p = cv.personal; const vis = cv.sectionVisibility;
    const contactParts = [p.email, p.phone, p.location].filter(Boolean);
    const links = [linkTag(p.linkedin), linkTag(p.website)].filter(Boolean);
    let html = `<div class="cv-template cv-template--classic"><header class="cv-header"><h1 class="cv-name">${esc(p.fullName) || 'Your Name'}</h1>${contactParts.length ? `<p class="cv-contact">${contactParts.map(esc).join(' · ')}</p>` : ''}${links.length ? `<p class="cv-links">${links.join(' · ')}</p>` : ''}</header><hr class="cv-rule">`;

    if (vis.summary && cv.summary.trim()) html += section('Professional Summary', `<p class="cv-paragraph">${br(cv.summary)}</p>`);
    if (vis.experience && cv.experience.length) html += section('Work Experience', cv.experience.map((e) => `<div class="cv-entry"><div class="cv-entry__head"><h3 class="cv-entry__title">${esc(e.jobTitle) || 'Job Title'}</h3><span class="cv-entry__dates">${esc(dr(e.startDate, e.endDate, e.current))}</span></div><div class="cv-entry__sub">${esc(e.company)}</div>${e.responsibilities ? `<p class="cv-paragraph">${br(e.responsibilities)}</p>` : ''}${e.achievements ? `<p class="cv-paragraph cv-paragraph--achievements"><strong>Achievements:</strong> ${br(e.achievements)}</p>` : ''}</div>`).join(''));
    if (vis.education && cv.education.length) html += section('Education', cv.education.map((e) => `<div class="cv-entry"><div class="cv-entry__head"><h3 class="cv-entry__title">${esc(e.qualification) || 'Qualification'}</h3><span class="cv-entry__dates">${esc(dr(e.startDate, e.endDate, false))}</span></div><div class="cv-entry__sub">${esc(e.institution)}${e.field ? ' · ' + esc(e.field) : ''}</div></div>`).join(''));
    if (vis.skills) { const s = cv.skills; const groups = []; if (s.technical.length) groups.push(['Technical', s.technical]); if (s.interpersonal.length) groups.push(['Interpersonal', s.interpersonal]); if (s.industry.length) groups.push(['Industry', s.industry]); if (groups.length) html += section('Skills', groups.map(([label, arr]) => `<div class="cv-skill-group"><span class="cv-skill-label">${esc(label)}:</span><span class="cv-skill-list">${arr.map(esc).join(', ')}</span></div>`).join('')); }
    if (vis.certifications && cv.certifications.length) html += section('Certifications', cv.certifications.map((c) => `<div class="cv-inline"><strong>${esc(c.name)}</strong>${c.issuer ? ' — ' + esc(c.issuer) : ''}${c.date ? ' · ' + esc(c.date) : ''}</div>`).join(''));
    if (vis.languages && cv.languages.length) html += section('Languages', `<p class="cv-paragraph">${cv.languages.map((l) => `${esc(l.language)} (${esc(l.proficiency)})`).join(' · ')}</p>`);
    if (vis.projects && cv.projects.length) html += section('Projects', cv.projects.map((x) => `<div class="cv-entry"><h3 class="cv-entry__title">${esc(x.name)}</h3>${x.url ? `<div class="cv-entry__sub">${esc(x.url)}</div>` : ''}${x.description ? `<p class="cv-paragraph">${br(x.description)}</p>` : ''}</div>`).join(''));
    if (vis.volunteer && cv.volunteer.length) html += section('Volunteer Experience', cv.volunteer.map((v) => `<div class="cv-entry"><div class="cv-entry__head"><h3 class="cv-entry__title">${esc(v.role) || 'Role'}</h3><span class="cv-entry__dates">${esc(dr(v.startDate, v.endDate, false))}</span></div><div class="cv-entry__sub">${esc(v.organization)}</div>${v.description ? `<p class="cv-paragraph">${br(v.description)}</p>` : ''}</div>`).join(''));
    if (vis.awards && cv.awards.length) html += section('Awards & Achievements', cv.awards.map((a) => `<div class="cv-inline"><strong>${esc(a.title)}</strong>${a.issuer ? ' — ' + esc(a.issuer) : ''}${a.date ? ' · ' + esc(a.date) : ''}${a.description ? `<div class="cv-paragraph">${br(a.description)}</div>` : ''}</div>`).join(''));
    if (vis.references && cv.references.length) html += section('References', cv.references.map((r) => `<div class="cv-entry cv-entry--ref"><div class="cv-entry__title">${esc(r.name)}</div><div class="cv-entry__sub">${esc([r.role, r.company].filter(Boolean).join(' · '))}</div><div class="cv-entry__sub">${esc([r.email, r.phone].filter(Boolean).join(' · '))}</div></div>`).join(''));

    html += `</div>`; return html;
  }
  window.HendrickTemplateRenderers.classic = render;
})();
