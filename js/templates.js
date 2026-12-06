(function () {
  'use strict';
  const META = [
    { id: 'classic', name: 'Classic', tier: 'free', tagline: 'Timeless, traditional, always appropriate.', tags: ['ATS-safe', 'Single column', 'Serif'] },
    { id: 'modern', name: 'Modern', tier: 'free', tagline: 'Contemporary with a bold sidebar.', tags: ['Two column', 'Sidebar', 'Bold'] },
    { id: 'corporate', name: 'Corporate', tier: 'free', tagline: 'Structured for business environments.', tags: ['ATS-safe', 'Business', 'Structured'] },
    { id: 'minimalist', name: 'Minimalist', tier: 'free', tagline: 'Quiet confidence through whitespace.', tags: ['Whitespace', 'Minimal', 'Serif'] },
    { id: 'graduate', name: 'Graduate', tier: 'free', tagline: 'Built for first-time job seekers.', tags: ['Graduates', 'Education-first', 'Friendly'] },
  ];
  const BY_ID = META.reduce((acc, t) => { acc[t.id] = t; return acc; }, {});

  function render(templateId, cv) {
    const fn = window.HendrickTemplateRenderers && window.HendrickTemplateRenderers[templateId];
    if (!fn) return '<div class="cv-template"><p>Template not loaded.</p></div>';
    return fn(cv);
  }

  window.HendrickTemplates = { list: () => META.slice(), get: (id) => BY_ID[id] || null, default: () => BY_ID.classic, render };
})();
