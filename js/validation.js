(function () {
  'use strict';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_RE = /^[+\d\s()\-.]{6,}$/;

  function validate(cv) {
    const issues = [];
    const add = (field, level, message) => issues.push({ field, level, message });
    if (!cv.personal.fullName.trim()) add('personal.fullName', 'error', 'Full name is required to download.');
    if (cv.personal.email && !EMAIL_RE.test(cv.personal.email)) add('personal.email', 'warning', 'Email looks malformed.');
    if (cv.personal.phone && !PHONE_RE.test(cv.personal.phone)) add('personal.phone', 'warning', 'Phone number looks unusual.');
    cv.experience.forEach((e, i) => {
      if (e.startDate && e.endDate && !e.current && e.endDate < e.startDate) add(`experience.${i}.dates`, 'warning', `Experience "${e.jobTitle || 'entry ' + (i + 1)}": end date is before start date.`);
    });
    cv.education.forEach((e, i) => {
      if (e.startDate && e.endDate && e.endDate < e.startDate) add(`education.${i}.dates`, 'warning', `Education "${e.institution || 'entry ' + (i + 1)}": end date is before start date.`);
    });
    return issues;
  }

  function canDownload(cv) { return validate(cv).every((i) => i.level !== 'error'); }
  window.HendrickValidation = { validate, canDownload };
})();
