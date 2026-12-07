(function () {
  'use strict';

  const SCHEMA_VERSION = 1;

  const SECTION_KEYS = [
    'personal', 'summary', 'experience', 'education', 'skills',
    'certifications', 'languages', 'projects', 'volunteer',
    'awards', 'references',
  ];

  const SECTION_LABELS = {
    personal: 'Personal Information',
    summary: 'Professional Summary',
    experience: 'Work Experience',
    education: 'Education',
    skills: 'Skills',
    certifications: 'Certifications',
    languages: 'Languages',
    projects: 'Projects',
    volunteer: 'Volunteer Experience',
    awards: 'Awards & Achievements',
    references: 'References',
  };

  const REPEATABLE_SECTIONS = [
    'experience', 'education', 'certifications', 'languages',
    'projects', 'volunteer', 'awards', 'references',
  ];

  function generateId() {
    return 'cv_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function createEntry(sectionKey) {
    const id = generateId();
    switch (sectionKey) {
      case 'experience': return { id, jobTitle: '', company: '', startDate: '', endDate: '', current: false, responsibilities: '', achievements: '' };
      case 'education': return { id, institution: '', qualification: '', field: '', startDate: '', endDate: '' };
      case 'certifications': return { id, name: '', issuer: '', date: '' };
      case 'languages': return { id, language: '', proficiency: 'Fluent' };
      case 'projects': return { id, name: '', description: '', url: '' };
      case 'volunteer': return { id, role: '', organization: '', startDate: '', endDate: '', description: '' };
      case 'awards': return { id, title: '', issuer: '', date: '', description: '' };
      case 'references': return { id, name: '', role: '', company: '', email: '', phone: '' };
      default: return { id };
    }
  }

  function createEmptyCV() {
    const now = Date.now();
    return {
      schemaVersion: SCHEMA_VERSION,
      id: generateId(),
      name: 'My New CV',
      createdAt: now,
      updatedAt: now,
      templateId: 'classic',
      personal: { fullName: '', email: '', phone: '', location: '', linkedin: '', website: '' },
      summary: '',
      // Start with 1 open entry so the user can type immediately
      experience: [createEntry('experience')],
      education: [createEntry('education')],
      skills: { technical: [], interpersonal: [], industry: [] },
      certifications: [],
      languages: [],
      projects: [],
      volunteer: [],
      awards: [],
      references: [],
      sectionOrder: SECTION_KEYS.slice(),
      sectionVisibility: SECTION_KEYS.reduce((acc, k) => { acc[k] = true; return acc; }, {}),
    };
  }

  function createDemoCV() {
    const cv = createEmptyCV();
    cv.name = 'Demo CV';
    cv.personal = { fullName: 'Thandiwe Mkhize', email: 'thandiwe@example.com', phone: '+27 82 555 0123', location: 'Cape Town', linkedin: '', website: '' };
    cv.summary = 'Dedicated marketing professional with 5+ years of experience in digital strategy and brand management.';
    cv.experience = [{ id: generateId(), jobTitle: 'Marketing Manager', company: 'Acme Inc.', startDate: '2020-01', endDate: '', current: true, responsibilities: 'Developed digital strategy.\nManaged a team of 4.', achievements: 'Increased engagement by 40%.' }];
    cv.education = [{ id: generateId(), institution: 'University of Cape Town', qualification: 'BCom Marketing', field: 'Marketing', startDate: '2015-02', endDate: '2018-11' }];
    cv.skills = { technical: ['Google Analytics', 'SEO'], interpersonal: ['Leadership', 'Communication'], industry: ['Digital Strategy'] };
    return cv;
  }

  function migrateCV(cv) {
    if (!cv || typeof cv !== 'object') return createEmptyCV();
    const fresh = createEmptyCV();
    cv = Object.assign({}, fresh, cv);
    cv.personal = Object.assign({}, fresh.personal, cv.personal || {});
    cv.skills = Object.assign({}, fresh.skills, cv.skills || {});
    cv.sectionVisibility = Object.assign({}, fresh.sectionVisibility, cv.sectionVisibility || {});
    cv.id = String(cv.id || generateId());
    cv.name = String(cv.name || 'Untitled CV');
    cv.summary = String(cv.summary || '');
    cv.templateId = String(cv.templateId || 'classic');
    ['fullName', 'email', 'phone', 'location', 'linkedin', 'website'].forEach((k) => { cv.personal[k] = String(cv.personal[k] || ''); });
    ['technical', 'interpersonal', 'industry'].forEach((k) => { if (!Array.isArray(cv.skills[k])) cv.skills[k] = []; });
    REPEATABLE_SECTIONS.forEach((k) => { if (!Array.isArray(cv[k])) cv[k] = []; });
    if (!Array.isArray(cv.sectionOrder) || !cv.sectionOrder.length) cv.sectionOrder = fresh.sectionOrder.slice();
    if (!cv.createdAt) cv.createdAt = Date.now();
    if (!cv.updatedAt) cv.updatedAt = cv.createdAt;
    cv.schemaVersion = SCHEMA_VERSION;
    return cv;
  }

  window.HendrickSchema = { SCHEMA_VERSION, SECTION_KEYS, SECTION_LABELS, REPEATABLE_SECTIONS, generateId, createEmptyCV, createEntry, createDemoCV, migrateCV };
})();
