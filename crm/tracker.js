/* Muvap Web Tracker — plant en cada página de davidbervic.com */
(function () {
  var WEBHOOK = 'https://davidbervic.app.n8n.cloud/webhook/mvp-track';
  var COOKIE_UID = 'mvp_uid';

  function getCookie(name) {
    var m = document.cookie.match('(?:^|;)\\s*' + name + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : null;
  }

  function setCookie(name, val, days) {
    var d = new Date();
    d.setTime(d.getTime() + days * 864e5);
    document.cookie = name + '=' + encodeURIComponent(val) +
      ';expires=' + d.toUTCString() + ';path=/;SameSite=Lax';
  }

  function uuid4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  /* ── uid ── */
  var uid = getCookie(COOKIE_UID);
  if (!uid) { uid = uuid4(); setCookie(COOKIE_UID, uid, 365); }

  /* Expone el uid globalmente para que el form submit lo use */
  window.muvapUid = uid;

  /* Auto-rellena campos ocultos <input name="mvp_uid"> si los hay */
  function fillHiddenFields() {
    document.querySelectorAll('input[name="mvp_uid"]')
      .forEach(function (el) { el.value = uid; });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fillHiddenFields);
  } else {
    fillHiddenFields();
  }

  /* ── page_view ── fire and forget ── */
  try {
    var payload = JSON.stringify({
      type: 'page_view',
      uid: uid,
      page: location.pathname,
      title: document.title,
      referrer: document.referrer || ''
    });
    var xhr = new XMLHttpRequest();
    xhr.open('POST', WEBHOOK, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(payload);
  } catch (e) { /* silent */ }
})();
