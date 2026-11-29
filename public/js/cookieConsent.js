(function () {
  'use strict';
  if (window.__orbainCookiePreferences) return;
  window.__orbainCookiePreferences = true;
  var GA_ID = 'G-48HGT00G5Q';
  var mounted = false;
  var opener;

  function getChoice() {
    var parts = document.cookie.split(';');
    for (var i = 0; i < parts.length; i++) {
      var item = parts[i].trim().split('=');
      if (item.shift() === 'cookieConsent') {
        try {
          var value = decodeURIComponent(item.join('='));
          return value === 'accepted' || value === 'rejected' ? value : null;
        } catch (_) { return null; }
      }
    }
    return null;
  }
  function noTracking() { return navigator.doNotTrack === '1' || window.doNotTrack === '1'; }
  function clearTrackingCookies() {
    var fixed = ['orbain_web_visitor', 'orbain_web_session', 'visitorId', 'visitCount', 'firstVisitTimestamp', 'lastVisitTimestamp', 'daysSinceLastVisit'];
    var names = document.cookie.split(';').map(function (part) { return part.trim().split('=')[0]; });
    names.forEach(function (name) {
      if (fixed.indexOf(name) < 0 && !/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name)) return;
      ['', ';domain=' + window.location.hostname, ';domain=.orbain.eus'].forEach(function (domain) {
        document.cookie = name + '=;path=/;max-age=0;SameSite=Lax' + domain;
      });
    });
  }
  function updateButton() {
    var choice = getChoice();
    opener.title = 'Preferencia de cookies: ' + (choice === 'accepted' ? 'aceptadas' : choice === 'rejected' ? 'rechazadas' : 'sin decidir');
  }
  function close() {
    var banner = document.getElementById('cookie-banner');
    if (banner) banner.remove();
    opener.hidden = false;
    opener.setAttribute('aria-expanded', 'false');
    updateButton();
  }
  function choose(value) {
    document.cookie = 'cookieConsent=;path=/;max-age=0;domain=.orbain.eus';
    document.cookie = 'cookieConsent=;path=/;max-age=0';
    document.cookie = 'cookieConsent=' + value + ';path=/;max-age=31536000;SameSite=Lax' + (window.location.protocol === 'https:' ? ';Secure' : '');
    window['ga-disable-' + GA_ID] = value !== 'accepted' || noTracking();
    if (value === 'rejected') clearTrackingCookies();
    document.dispatchEvent(new CustomEvent(value === 'accepted' ? 'orbain:consent' : 'orbain:consent-rejected'));
    close();
    opener.focus();
  }
  function show(focus) {
    if (document.getElementById('cookie-banner')) return;
    var choice = getChoice();
    var banner = document.createElement('section');
    banner.id = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'orbain-cookie-title');
    banner.innerHTML = '<div class="orbain-cookie-copy"><h2 id="orbain-cookie-title">Cookies de análisis</h2>' +
      '<p>Si aceptas, registramos las páginas que visitas con un identificador de navegador. Puedes rechazarlo y seguir usando la web.</p>' +
      '<p class="orbain-cookie-state">Preferencia actual: ' + (choice === 'accepted' ? 'aceptadas' : choice === 'rejected' ? 'rechazadas' : 'sin decidir') + '.</p>' +
      (noTracking() ? '<p>El navegador tiene activado «No rastrear». No se enviarán visitas.</p>' : '') + '</div>' +
      '<div class="orbain-cookie-actions"><button type="button" id="cookie-reject-btn">Rechazar</button><button type="button" id="cookie-accept-btn">Aceptar</button></div>';
    document.body.appendChild(banner);
    opener.hidden = true;
    opener.setAttribute('aria-expanded', 'true');
    document.getElementById('cookie-accept-btn').addEventListener('click', function () { choose('accepted'); });
    document.getElementById('cookie-reject-btn').addEventListener('click', function () { choose('rejected'); });
    if (focus) document.getElementById('cookie-reject-btn').focus();
  }
  function init() {
    if (mounted || !document.body) return;
    mounted = true;
    var style = document.createElement('style');
    style.id = 'orbain-cookie-style';
    style.textContent = '#cookie-banner{position:fixed;bottom:0;left:0;right:0;z-index:100000;background:#1a1a1a;color:#fff;padding:20px 24px;display:flex;align-items:center;justify-content:space-between;gap:24px;box-shadow:0 -2px 15px #0003;font-family:Inter,Arial,sans-serif;text-align:left}#cookie-banner h2{font-size:18px;line-height:1.4;margin:0 0 7px;font-weight:700;color:#fff}#cookie-banner p{font-size:14px;line-height:1.5;margin:4px 0;color:#fff}#cookie-banner .orbain-cookie-state{color:#ccc;font-size:13px}#cookie-banner .orbain-cookie-copy{flex:1;min-width:0;max-width:950px}#cookie-banner .orbain-cookie-actions{display:flex;gap:10px;flex-shrink:0}#cookie-banner button{font:inherit;font-size:14px;min-height:44px;padding:10px 22px;cursor:pointer;border:1px solid #ccc;border-radius:5px;background:#fff;color:#1a1a1a}#cookie-banner #cookie-accept-btn{background:#ffd700;border-color:#ffd700}#orbain-cookie-preferences{position:fixed;bottom:12px;left:12px;z-index:99998;font:14px Inter,Arial,sans-serif;min-height:40px;padding:8px 14px;border:1px solid #888;border-radius:5px;background:#1a1a1a;color:#fff;cursor:pointer}#orbain-cookie-preferences[hidden]{display:none!important}#cookie-banner button:focus-visible,#orbain-cookie-preferences:focus-visible{outline:3px solid #ffd700;outline-offset:3px}@media(max-width:650px){#cookie-banner{flex-direction:column;align-items:stretch;padding:17px 16px;gap:12px}#cookie-banner .orbain-cookie-actions{justify-content:flex-end}#cookie-banner button{flex:1}#orbain-cookie-preferences{bottom:8px;left:8px}}';
    document.head.appendChild(style);
    opener = document.createElement('button');
    opener.type = 'button';
    opener.id = 'orbain-cookie-preferences';
    opener.textContent = 'Cookies';
    opener.setAttribute('aria-label', 'Preferencias de cookies');
    opener.setAttribute('aria-controls', 'cookie-banner');
    opener.setAttribute('aria-expanded', 'false');
    opener.addEventListener('click', function () { show(true); });
    document.body.appendChild(opener);
    document.addEventListener('click', function (event) {
      var target = event.target.closest ? event.target.closest('[data-cookie-preferences]') : null;
      if (target) { event.preventDefault(); show(true); }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && getChoice() && document.getElementById('cookie-banner')) { close(); opener.focus(); }
    });
    window['ga-disable-' + GA_ID] = getChoice() !== 'accepted' || noTracking();
    updateButton();
    if (!getChoice()) show(false);
  }
  // The loader runs inside body: slow modules or images must not delay consent.
  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
