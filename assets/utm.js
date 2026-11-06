// Reads UTM params from the URL, persists them in sessionStorage,
// and injects hidden inputs into every Netlify form on the page.
// Also provides work-email validation for inputs with data-work-email="true".
// Include this script (non-deferred) on any page with a Netlify form.
(function () {
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var STORE_KEY = 'muvap_utms';

  // Load previously stored UTMs (from an earlier page in this session)
  var stored = {};
  try { stored = JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}'); } catch (e) {}

  // Override with any UTMs present in the current URL
  var params = new URLSearchParams(window.location.search);
  var found = false;
  UTM_KEYS.forEach(function (k) {
    if (params.has(k)) { stored[k] = params.get(k); found = true; }
  });
  if (found || Object.keys(stored).length) {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(stored)); } catch (e) {}
  }

  // Inject hidden inputs into all Netlify forms so FormData picks them up automatically
  function inject() {
    document.querySelectorAll('form[data-netlify="true"]').forEach(function (form) {
      UTM_KEYS.forEach(function (k) {
        if (!form.querySelector('[name="' + k + '"]')) {
          var inp = document.createElement('input');
          inp.type = 'hidden';
          inp.name = k;
          inp.value = stored[k] || '';
          form.appendChild(inp);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }
})();

// Returns stored UTMs as a flat object (for manual fetch payloads that build URLSearchParams)
window.muvapGetUtms = function () {
  var STORE_KEY = 'muvap_utms';
  try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}'); } catch (e) { return {}; }
};

// Work-email validator — blocks consumer domains on inputs with data-work-email="true"
(function () {
  var BLOCKED = [
    'gmail','googlemail','yahoo','ymail','hotmail','outlook','live','icloud',
    'me','mac','protonmail','proton','aol','msn','zoho','tutanota',
    'mailinator','guerrillamail','inbox','mail','yandex','temp-mail'
  ];

  window.muvapIsWorkEmail = function (email) {
    var domain = ((email || '').toLowerCase().split('@')[1] || '');
    if (!domain) return false;
    var base = domain.split('.')[0];
    return BLOCKED.indexOf(base) === -1;
  };

  function wireWorkEmailInputs() {
    document.querySelectorAll('input[data-work-email]').forEach(function (el) {
      function check() {
        if (!el.value) { el.setCustomValidity(''); return; }
        el.setCustomValidity(
          window.muvapIsWorkEmail(el.value) ? '' : 'Please use your work email address.'
        );
      }
      el.addEventListener('input', check);
      el.addEventListener('blur', check);
      // Re-check on form submit (capture phase) so validateStep/checkValidity catches it
      var frm = el.closest('form');
      if (frm) {
        frm.addEventListener('submit', check, true);
        frm.addEventListener('click', function (e) {
          if (e.target && (e.target.type === 'submit' || e.target.dataset.next !== undefined)) check();
        }, true);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireWorkEmailInputs);
  } else {
    wireWorkEmailInputs();
  }
})();
