(function () {
  'use strict';

  function setActiveNav() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach((a) => {
      if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function initMobileNav() {
    const toggle = document.querySelector('.nav-toggle');
    const header = document.querySelector('.site-header');
    if (!toggle || !header) return;
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  function initYear() {
    document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
  }

  function toast(message, type = 'info', duration = 3200) {
    let host = document.querySelector('.toast-host');
    if (!host) { host = document.createElement('div'); host.className = 'toast-host'; document.body.appendChild(host); }
    const el = document.createElement('div');
    el.className = 'toast toast--' + type;
    el.textContent = message;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('toast--visible'));
    setTimeout(() => { el.classList.remove('toast--visible'); setTimeout(() => el.remove(), 250); }, duration);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function nl2br(str) { return escapeHtml(str).replace(/\r?\n/g, '<br>'); }

  function formatDate(str) {
    if (!str) return '';
    const m = /^(\d{4})-(\d{2})$/.exec(str);
    if (!m) return escapeHtml(str);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return months[parseInt(m[2], 10) - 1] + ' ' + m[1];
  }

  function dateRange(start, end, current) {
    const s = formatDate(start);
    const e = current ? 'Present' : formatDate(end);
    if (!s && !e) return '';
    if (!e) return s;
    if (!s) return e;
    return s + ' — ' + e;
  }

  function safeHref(url) {
    if (!url) return '';
    const s = String(url).trim();
    if (!s) return '';
    if (/^(https?:|mailto:|tel:)/i.test(s)) return s;
    return 'https://' + s.replace(/^\/+/, '');
  }

  const MINI_PREVIEWS = {
    classic: `<div class="tp tp--classic"><div class="tp-header"><div class="tp-name">Your Name</div><div class="tp-meta">email · phone · location</div></div><div class="tp-rule--heavy"></div><div class="tp-section">Summary</div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-line tp-line--w80"></div><div class="tp-section" style="margin-top:8%;">Experience</div><div class="tp-line tp-line--dark tp-line--w60"></div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-line tp-line--dark tp-line--w60" style="margin-top:6%;"></div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w80"></div></div>`,
    modern: `<div class="tp tp--modern"><div class="tp-side"><div class="tp-name">Your<br>Name</div><div class="tp-meta">email<br>phone<br>location</div><div class="tp-section">Skills</div><div class="tp-line"></div><div class="tp-line"></div><div class="tp-line tp-line--w80"></div><div class="tp-section">Languages</div><div class="tp-line"></div><div class="tp-line tp-line--w80"></div></div><div class="tp-main"><div class="tp-section">Summary</div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-section">Experience</div><div class="tp-line tp-line--dark tp-line--w60"></div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-section">Education</div><div class="tp-line tp-line--dark tp-line--w60"></div><div class="tp-line tp-line--w80"></div></div></div>`,
    corporate: `<div class="tp tp--corporate"><div class="tp-band"><div class="tp-name">Your Name</div><div class="tp-meta">email · phone · location</div></div><div class="tp-body"><div class="tp-section">Professional Summary</div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-line tp-line--w80"></div><div class="tp-section">Experience</div><div class="tp-line tp-line--dark tp-line--w60"></div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-section">Education</div><div class="tp-line tp-line--dark tp-line--w60"></div><div class="tp-line tp-line--w80"></div></div></div>`,
    minimalist: `<div class="tp tp--minimalist"><div class="tp-header"><div class="tp-name">Your Name</div><div class="tp-meta">email · phone · location</div></div><div class="tp-section">Summary</div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-section">Experience</div><div class="tp-line tp-line--dark tp-line--w60"></div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-section">Skills</div><div class="tp-line tp-line--w80"></div><div class="tp-line tp-line--w100"></div></div>`,
    graduate: `<div class="tp tp--graduate"><div class="tp-hero"><div class="tp-name">Your Name</div><div class="tp-meta">email · phone · location</div></div><div class="tp-body"><div class="tp-section">Education</div><div class="tp-line tp-line--dark tp-line--w60"></div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w90"></div><div class="tp-section">Skills</div><div><span class="tp-pill"></span><span class="tp-pill"></span><span class="tp-pill"></span><span class="tp-pill"></span></div><div class="tp-section">Experience</div><div class="tp-line tp-line--dark tp-line--w60"></div><div class="tp-line tp-line--w100"></div><div class="tp-line tp-line--w80"></div></div></div>`
  };

  function renderTemplateCard(t) {
    const preview = MINI_PREVIEWS[t.id] || '';
    const tags = t.tags.map((x) => `<span class="tag">${escapeHtml(x)}</span>`).join('');
    return `<article class="template-card"><div class="template-card__preview" aria-hidden="true">${preview}</div><div class="template-card__meta"><h3>${escapeHtml(t.name)}</h3><p class="template-card__tagline">${escapeHtml(t.tagline)}</p><div class="template-card__tags">${tags}</div><a href="builder.html?template=${encodeURIComponent(t.id)}" class="btn btn-primary btn-sm">Use this template</a></div></article>`;
  }

  document.addEventListener('DOMContentLoaded', () => { setActiveNav(); initMobileNav(); initYear(); });

  window.HendrickApp = { toast, escapeHtml, nl2br, formatDate, dateRange, safeHref, renderTemplateCard };
})();
