(function () {
  'use strict';
  function download() {
    document.body.classList.add('printing');
    let cleaned = false;
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove('printing');
      window.removeEventListener('afterprint', cleanup);
    }
    window.addEventListener('afterprint', cleanup);
    setTimeout(() => {
      try { window.print(); } finally { setTimeout(cleanup, 1500); }
    }, 80);
  }
  window.HendrickPDF = { download };
})();
