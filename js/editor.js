(function () {
  'use strict';
  const Schema = window.HendrickSchema;
  const Storage = window.HendrickStorage;
  const Templates = window.HendrickTemplates;
  const Validation = window.HendrickValidation;
  const App = window.HendrickApp;
  const PROFICIENCY_OPTIONS = ['Basic', 'Conversational', 'Professional', 'Fluent', 'Native'];

  class CVEditor {
    constructor(opts) {
      this.editorEl = opts.editorEl;
      this.previewPageEl = opts.previewPageEl;
      this.statusEl = opts.statusEl;
      this.cv = opts.cv;
      this.saveTimer = null;
      this.collapsed = {};
      this.issues = [];
      this.render(); this.bind(); this.renderPreview(); this.validateAndMark(); this.updateStatus('saved');
    }

    render() {
      this.editorEl.innerHTML = this.renderCVNameField() + this.cv.sectionOrder.map((key, i) => this.renderSection(key, i)).join('');
    }

    renderCVNameField() {
      return `<div class="ed-cv-name"><label class="ed-label" for="cv-name-input">CV name</label><input id="cv-name-input" class="ed-input" type="text" value="${App.escapeHtml(this.cv.name)}" placeholder="e.g. Marketing CV"></div>`;
    }

    renderSection(key, index) {
      const collapsed = !!this.collapsed[key];
      const visible = this.cv.sectionVisibility[key] !== false;
      const isFirst = index === 0;
      const isLast = index === this.cv.sectionOrder.length - 1;
      const body = collapsed ? '' : `<div class="ed-section__body">${this.renderSectionBody(key)}</div>`;
      return `<section class="ed-section${collapsed ? ' is-collapsed' : ''}${visible ? '' : ' is-hidden'}" data-key="${key}"><header class="ed-section__header"><button type="button" class="ed-section__toggle" data-action="toggle-collapse" data-key="${key}" aria-expanded="${!collapsed}"><span class="ed-section__chev">${collapsed ? '▸' : '▾'}</span><span class="ed-section__title">${App.escapeHtml(Schema.SECTION_LABELS[key])}</span></button><div class="ed-section__controls"><label class="ed-switch"><input type="checkbox" data-action="toggle-visibility" data-key="${key}" ${visible ? 'checked' : ''}><span class="ed-switch__track"><span class="ed-switch__thumb"></span></span></label><button type="button" class="ed-icon-btn" data-action="move-up" data-key="${key}" ${isFirst ? 'disabled' : ''}>↑</button><button type="button" class="ed-icon-btn" data-action="move-down" data-key="${key}" ${isLast ? 'disabled' : ''}>↓</button></div></header>${body}</section>`;
    }

    renderSectionBody(key) {
      switch (key) {
        case 'personal': return this.renderPersonal();
        case 'summary': return this.renderSummary();
        case 'experience': return this.renderExperience();
        case 'education': return this.renderEducation();
        case 'skills': return this.renderSkills();
        case 'certifications': return this.renderCertifications();
        case 'languages': return this.renderLanguages();
        case 'projects': return this.renderProjects();
        case 'volunteer': return this.renderVolunteer();
        case 'awards': return this.renderAwards();
        case 'references': return this.renderReferences();
        default: return '';
      }
    }

    input(name, label, value, opts) {
      opts = opts || {};
      return `<div class="ed-field"><label class="ed-label">${App.escapeHtml(label)}</label><input class="ed-input" type="${opts.type || 'text'}" data-field="${name}" value="${App.escapeHtml(value || '')}" placeholder="${App.escapeHtml(opts.placeholder || '')}"></div>`;
    }

    textarea(name, label, value, rows) {
      return `<div class="ed-field ed-field--full"><label class="ed-label">${App.escapeHtml(label)}</label><textarea class="ed-input ed-textarea" rows="${rows || 4}" data-field="${name}">${App.escapeHtml(value || '')}</textarea></div>`;
    }

    renderPersonal() {
      const p = this.cv.personal;
      return `<div class="ed-grid">${this.input('personal.fullName', 'Full name', p.fullName)}${this.input('personal.email', 'Email', p.email, {type:'email'})}${this.input('personal.phone', 'Phone', p.phone)}${this.input('personal.location', 'Location', p.location)}${this.input('personal.linkedin', 'LinkedIn (optional)', p.linkedin)}${this.input('personal.website', 'Website (optional)', p.website)}</div>`;
    }

    renderSummary() { return this.textarea('summary', 'Professional summary', this.cv.summary, 5); }

    entryHead(index, total, sectionKey) {
      return `<div class="ed-entry__head"><span class="ed-entry__num">Entry ${index + 1} of ${total}</span><div class="ed-entry__controls"><button type="button" class="ed-icon-btn" data-action="entry-up" data-key="${sectionKey}" data-index="${index}" ${index === 0 ? 'disabled' : ''}>↑</button><button type="button" class="ed-icon-btn" data-action="entry-down" data-key="${sectionKey}" data-index="${index}" ${index === total - 1 ? 'disabled' : ''}>↓</button><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="${sectionKey}" data-index="${index}">Remove</button></div></div>`;
    }

    renderExperience() {
      const arr = this.cv.experience;
      const entries = arr.map((e, i) => `<div class="ed-entry"><div class="ed-entry__head"><span class="ed-entry__num">Entry ${i+1}</span><div class="ed-entry__controls"><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="experience" data-index="${i}">Remove</button></div></div><div class="ed-grid">${this.input(`experience.${i}.jobTitle`, 'Job title', e.jobTitle)}${this.input(`experience.${i}.company`, 'Company', e.company)}${this.input(`experience.${i}.startDate`, 'Start', e.startDate, {type:'month'})}<div class="ed-field"><label class="ed-label">End</label><input class="ed-input" type="month" data-field="experience.${i}.endDate" value="${App.escapeHtml(e.endDate)}" ${e.current ? 'disabled' : ''}><label class="ed-inline-check"><input type="checkbox" data-field="experience.${i}.current" ${e.current ? 'checked' : ''}><span>Current role</span></label></div>${this.textarea(`experience.${i}.responsibilities`, 'Responsibilities', e.responsibilities, 3)}${this.textarea(`experience.${i}.achievements`, 'Achievements', e.achievements, 2)}</div></div>`).join('');
      return `${entries}<button type="button" class="ed-add" data-action="entry-add" data-key="experience">+ Add experience</button>`;
    }

    renderEducation() {
      const arr = this.cv.education;
      const entries = arr.map((e, i) => `<div class="ed-entry"><div class="ed-entry__head"><span class="ed-entry__num">Entry ${i+1}</span><div class="ed-entry__controls"><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="education" data-index="${i}">Remove</button></div></div><div class="ed-grid">${this.input(`education.${i}.institution`, 'Institution', e.institution)}${this.input(`education.${i}.qualification`, 'Qualification', e.qualification)}${this.input(`education.${i}.startDate`, 'Start', e.startDate, {type:'month'})}${this.input(`education.${i}.endDate`, 'End', e.endDate, {type:'month'})}</div></div>`).join('');
      return `${entries}<button type="button" class="ed-add" data-action="entry-add" data-key="education">+ Add education</button>`;
    }

    renderSkills() {
      const s = this.cv.skills;
      const toStr = (arr) => (arr || []).join(', ');
      return `<div class="ed-grid"><div class="ed-field ed-field--full"><label class="ed-label">Technical skills</label><input class="ed-input" type="text" data-field="skills.technical" value="${App.escapeHtml(toStr(s.technical))}" placeholder="e.g. Excel, SQL"></div><div class="ed-field ed-field--full"><label class="ed-label">Interpersonal skills</label><input class="ed-input" type="text" data-field="skills.interpersonal" value="${App.escapeHtml(toStr(s.interpersonal))}" placeholder="e.g. Communication"></div><div class="ed-field ed-field--full"><label class="ed-label">Industry skills</label><input class="ed-input" type="text" data-field="skills.industry" value="${App.escapeHtml(toStr(s.industry))}" placeholder="e.g. SEO"></div></div>`;
    }

    renderCertifications() {
      const arr = this.cv.certifications;
      const entries = arr.map((c, i) => `<div class="ed-entry"><div class="ed-entry__head"><span class="ed-entry__num">Entry ${i+1}</span><div class="ed-entry__controls"><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="certifications" data-index="${i}">Remove</button></div></div><div class="ed-grid">${this.input(`certifications.${i}.name`, 'Name', c.name)}${this.input(`certifications.${i}.issuer`, 'Issuer', c.issuer)}${this.input(`certifications.${i}.date`, 'Date', c.date)}</div></div>`).join('');
      return `${entries}<button type="button" class="ed-add" data-action="entry-add" data-key="certifications">+ Add certification</button>`;
    }

    renderLanguages() {
      const arr = this.cv.languages;
      const entries = arr.map((l, i) => `<div class="ed-entry"><div class="ed-entry__head"><span class="ed-entry__num">Entry ${i+1}</span><div class="ed-entry__controls"><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="languages" data-index="${i}">Remove</button></div></div><div class="ed-grid">${this.input(`languages.${i}.language`, 'Language', l.language)}<div class="ed-field"><label class="ed-label">Proficiency</label><select class="ed-input" data-field="languages.${i}.proficiency">${PROFICIENCY_OPTIONS.map((o) => `<option value="${o}" ${o === l.proficiency ? 'selected' : ''}>${o}</option>`).join('')}</select></div></div></div>`).join('');
      return `${entries}<button type="button" class="ed-add" data-action="entry-add" data-key="languages">+ Add language</button>`;
    }

    renderProjects() {
      const arr = this.cv.projects;
      const entries = arr.map((p, i) => `<div class="ed-entry"><div class="ed-entry__head"><span class="ed-entry__num">Entry ${i+1}</span><div class="ed-entry__controls"><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="projects" data-index="${i}">Remove</button></div></div><div class="ed-grid">${this.input(`projects.${i}.name`, 'Project name', p.name)}${this.input(`projects.${i}.url`, 'URL', p.url)}${this.textarea(`projects.${i}.description`, 'Description', p.description, 3)}</div></div>`).join('');
      return `${entries}<button type="button" class="ed-add" data-action="entry-add" data-key="projects">+ Add project</button>`;
    }

    renderVolunteer() {
      const arr = this.cv.volunteer;
      const entries = arr.map((v, i) => `<div class="ed-entry"><div class="ed-entry__head"><span class="ed-entry__num">Entry ${i+1}</span><div class="ed-entry__controls"><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="volunteer" data-index="${i}">Remove</button></div></div><div class="ed-grid">${this.input(`volunteer.${i}.role`, 'Role', v.role)}${this.input(`volunteer.${i}.organization`, 'Organization', v.organization)}${this.input(`volunteer.${i}.startDate`, 'Start', v.startDate, {type:'month'})}${this.input(`volunteer.${i}.endDate`, 'End', v.endDate, {type:'month'})}${this.textarea(`volunteer.${i}.description`, 'Description', v.description, 2)}</div></div>`).join('');
      return `${entries}<button type="button" class="ed-add" data-action="entry-add" data-key="volunteer">+ Add volunteer</button>`;
    }

    renderAwards() {
      const arr = this.cv.awards;
      const entries = arr.map((a, i) => `<div class="ed-entry"><div class="ed-entry__head"><span class="ed-entry__num">Entry ${i+1}</span><div class="ed-entry__controls"><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="awards" data-index="${i}">Remove</button></div></div><div class="ed-grid">${this.input(`awards.${i}.title`, 'Title', a.title)}${this.input(`awards.${i}.issuer`, 'Issuer', a.issuer)}${this.input(`awards.${i}.date`, 'Date', a.date)}</div></div>`).join('');
      return `${entries}<button type="button" class="ed-add" data-action="entry-add" data-key="awards">+ Add award</button>`;
    }

    renderReferences() {
      const arr = this.cv.references;
      const entries = arr.map((r, i) => `<div class="ed-entry"><div class="ed-entry__head"><span class="ed-entry__num">Entry ${i+1}</span><div class="ed-entry__controls"><button type="button" class="ed-text-btn ed-text-btn--danger" data-action="entry-remove" data-key="references" data-index="${i}">Remove</button></div></div><div class="ed-grid">${this.input(`references.${i}.name`, 'Name', r.name)}${this.input(`references.${i}.role`, 'Role', r.role)}${this.input(`references.${i}.company`, 'Company', r.company)}</div></div>`).join('');
      return `${entries}<button type="button" class="ed-add" data-action="entry-add" data-key="references">+ Add reference</button>`;
    }

    bind() {
      this.editorEl.addEventListener('input', (e) => this.onInput(e));
      this.editorEl.addEventListener('change', (e) => this.onInput(e));
      this.editorEl.addEventListener('click', (e) => this.onClick(e));
    }

    onInput(e) {
      const t = e.target;
      const field = t.getAttribute && t.getAttribute('data-field');
      if (t.id === 'cv-name-input') { this.cv.name = t.value; this.scheduleSave(); return; }
      if (!field) return;
      const value = t.type === 'checkbox' ? t.checked : t.value;
      if (field.startsWith('personal.')) { this.cv.personal[field.slice(9)] = value; this.scheduleSave(); this.renderPreview(); return; }
      if (field === 'summary') { this.cv.summary = value; this.scheduleSave(); this.renderPreview(); return; }
      if (field.startsWith('skills.')) { this.cv.skills[field.slice(7)] = String(value).split(',').map(s => s.trim()).filter(Boolean); this.scheduleSave(); this.renderPreview(); return; }
      const match = /^(\w+)\.(\d+)\.(\w+)$/.exec(field);
      if (match) {
        const [, sectionKey, idxStr, prop] = match;
        const idx = parseInt(idxStr, 10);
        if (this.cv[sectionKey] && this.cv[sectionKey][idx]) {
          this.cv[sectionKey][idx][prop] = value;
          if (sectionKey === 'experience' && prop === 'current') {
            const container = t.closest('.ed-entry');
            const endInput = container && container.querySelector('input[data-field$=".endDate"]');
            if (endInput) { endInput.disabled = value; if (value) endInput.value = ''; }
            if (value) this.cv.experience[idx].endDate = '';
          }
          this.scheduleSave(); this.renderPreview();
        }
      }
    }

    onClick(e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const key = btn.getAttribute('data-key');
      const idx = btn.getAttribute('data-index');

      if (action === 'toggle-collapse') { this.collapsed[key] = !this.collapsed[key]; this.render(); return; }
      if (action === 'toggle-visibility') { this.cv.sectionVisibility[key] = btn.checked; this.scheduleSave(); this.renderPreview(); return; }
      if (action === 'move-up' || action === 'move-down') {
        const i = this.cv.sectionOrder.indexOf(key); const j = i + (action === 'move-up' ? -1 : 1);
        if (j >= 0 && j < this.cv.sectionOrder.length) { [this.cv.sectionOrder[i], this.cv.sectionOrder[j]] = [this.cv.sectionOrder[j], this.cv.sectionOrder[i]]; this.render(); this.scheduleSave(); }
        return;
      }
      if (action === 'entry-add') { this.cv[key].push(Schema.createEntry(key)); this.collapsed[key] = false; this.render(); this.scheduleSave(); this.renderPreview(); return; }
      if (action === 'entry-remove') { if (!confirm('Remove this entry?')) return; this.cv[key].splice(parseInt(idx, 10), 1); this.render(); this.scheduleSave(); this.renderPreview(); return; }
    }

    renderPreview() { this.previewPageEl.innerHTML = Templates.render(this.cv.templateId, this.cv); }
    scheduleSave() { this.updateStatus('saving'); clearTimeout(this.saveTimer); this.saveTimer = setTimeout(() => this.save(), 400); }
    save() { if (Storage.saveCV(this.cv).ok) { this.updateStatus('saved'); this.validateAndMark(); } else { this.updateStatus('error'); } }

    updateStatus(state) {
      if (!this.statusEl) return;
      this.statusEl.classList.remove('save-status--ok', 'save-status--error');
      if (state === 'saving') this.statusEl.textContent = 'Saving…';
      else if (state === 'saved') { this.statusEl.textContent = 'All changes saved'; this.statusEl.classList.add('save-status--ok'); }
      else if (state === 'error') { this.statusEl.textContent = 'Save failed'; this.statusEl.classList.add('save-status--error'); }
      else this.statusEl.textContent = 'Not saved';
    }

    validateAndMark() {
      this.editorEl.querySelectorAll('.ed-field.has-error, .ed-field.has-warning').forEach((el) => el.classList.remove('has-error', 'has-warning'));
      Validation.validate(this.cv).forEach((issue) => {
        if (issue.level !== 'error' && issue.level !== 'warning') return;
        const el = this.editorEl.querySelector(`[data-field="${issue.field}"]`);
        if (el) { const wrap = el.closest('.ed-field'); if (wrap) wrap.classList.add(issue.level === 'error' ? 'has-error' : 'has-warning'); }
      });
      const btn = document.getElementById('btn-download');
      if (btn) { const ok = Validation.canDownload(this.cv); btn.disabled = !ok; btn.title = ok ? 'Download as PDF' : 'Add name first'; }
    }
  }
  window.HendrickEditor = CVEditor;
})();
