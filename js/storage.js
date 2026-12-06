(function () {
  'use strict';
  const KEY_LIST = 'hendrick_cv_list';
  const KEY_ACTIVE = 'hendrick_cv_active';
  const KEY_PREFIX = 'hendrick_cv_';
  const SOFT_LIMIT_BYTES = 4 * 1024 * 1024;
  const { migrateCV, generateId } = window.HendrickSchema;

  function _parse(str, fallback) { try { return JSON.parse(str); } catch { return fallback; } }
  function _readList() { return _parse(localStorage.getItem(KEY_LIST), []); }
  function _writeList(list) { localStorage.setItem(KEY_LIST, JSON.stringify(list)); }
  function _cvKey(id) { return KEY_PREFIX + id; }

  function listCVs() { return _readList(); }
  function loadCV(id) {
    if (!id) return null;
    const raw = localStorage.getItem(_cvKey(id));
    if (!raw) return null;
    const parsed = _parse(raw, null);
    if (!parsed) return null;
    return migrateCV(parsed);
  }

  function saveCV(cv) {
    if (!cv || !cv.id) throw new Error('saveCV: missing id');
    cv.updatedAt = Date.now();
    const payload = JSON.stringify(cv);
    const sizeBytes = new Blob([payload]).size;
    if (sizeBytes > SOFT_LIMIT_BYTES) {
      if (!window.confirm('CV is large. Continue?')) return { ok: false, reason: 'size' };
    }
    try { localStorage.setItem(_cvKey(cv.id), payload); } catch (err) { return { ok: false, reason: 'quota', error: err }; }
    const list = _readList();
    const entry = { id: cv.id, name: cv.name || 'Untitled CV', templateId: cv.templateId || 'classic', updatedAt: cv.updatedAt };
    const i = list.findIndex((item) => item.id === cv.id);
    if (i >= 0) list[i] = entry; else list.unshift(entry);
    _writeList(list);
    return { ok: true, sizeBytes };
  }

  function deleteCV(id) {
    if (!id) return;
    localStorage.removeItem(_cvKey(id));
    const list = _readList().filter((x) => x.id !== id);
    _writeList(list);
    if (getActiveCVId() === id) setActiveCVId(list.length ? list[0].id : null);
  }

  function getActiveCVId() { return localStorage.getItem(KEY_ACTIVE); }
  function setActiveCVId(id) { if (id) localStorage.setItem(KEY_ACTIVE, id); else localStorage.removeItem(KEY_ACTIVE); }
  
  function getStorageSize() {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      total += (k.length + (localStorage.getItem(k) || '').length);
    }
    return total;
  }

  function exportCV(cv) {
    const blob = new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safe = (cv.name || 'cv').replace(/[^\w\-]+/g, '_');
    a.href = url; a.download = safe + '.hendrick.json';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  function importCVFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const migrated = migrateCV(parsed);
          if (!migrated.id || loadCV(migrated.id)) migrated.id = generateId();
          saveCV(migrated);
          resolve(migrated);
        } catch (err) { reject(err); }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  function clearAll() {
    const list = _readList();
    list.forEach((item) => localStorage.removeItem(_cvKey(item.id)));
    localStorage.removeItem(KEY_LIST);
    localStorage.removeItem(KEY_ACTIVE);
  }

  window.HendrickStorage = { listCVs, loadCV, saveCV, deleteCV, getActiveCVId, setActiveCVId, getStorageSize, exportCV, importCVFromFile, clearAll, SOFT_LIMIT_BYTES };
})();
