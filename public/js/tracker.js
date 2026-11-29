(function () {
  'use strict';
  var endpoint = 'https://orbainbulego.duckdns.org/api/public/web-visits';
  if (window.location.origin !== 'https://orbain.eus' && window.location.origin !== 'https://www.orbain.eus') return;
  if (window.__orbainWebAnalytics) return;
  window.__orbainWebAnalytics = true;
  var sent = false;

  function cookie(name) {
    var items = document.cookie.split(';');
    for (var i = 0; i < items.length; i++) {
      var pair = items[i].trim().split('=');
      if (pair.shift() === name) {
        try { return decodeURIComponent(pair.join('=')); } catch (_) { return ''; }
      }
    }
    return '';
  }
  function save(name, value, seconds) {
    document.cookie = name + '=' + encodeURIComponent(value) + ';path=/;max-age=' + seconds + ';SameSite=Lax;Secure';
  }
  function id() {
    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function valid(value) { return /^[a-f0-9]{32}$/.test(value); }
  function init() {
    if (sent || cookie('cookieConsent') !== 'accepted') return;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    var visitor = cookie('orbain_web_visitor');
    var first = !valid(visitor);
    if (first) visitor = id();
    var session = cookie('orbain_web_session');
    if (first || !valid(session)) session = id();
    save('orbain_web_visitor', visitor, 365 * 86400);
    save('orbain_web_session', session, 1800);
    // Do not claim distinct visitors if the browser cannot preserve the identifier.
    if (cookie('orbain_web_visitor') !== visitor || cookie('orbain_web_session') !== session) return;
    sent = true;
    var params = new URLSearchParams(window.location.search);
    var path = window.location.pathname;
    var drop = params.get('drop') || '';
    if (path === '/pags/drops/dropModelo.html' && /^[a-zA-Z0-9_-]{1,60}$/.test(drop)) path += '?drop=' + encodeURIComponent(drop);
    var referrer = '';
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch (_) {}
    var agent = navigator.userAgent || '';
    var tablet = /iPad|Tablet/i.test(agent) || (/Macintosh/i.test(agent) && navigator.maxTouchPoints > 1) || (/Android/i.test(agent) && !/Mobile/i.test(agent));
    var device = tablet ? 'tablet' : /Mobi|iPhone|iPod|Android/i.test(agent) ? 'mobile' : 'desktop';
    var event = { event_id: id(), visitor_id: visitor, session_id: session, page: path,
      referrer: referrer, source: (params.get('utm_source') || '').slice(0, 60), device: device, consent: true };
    var tries = 0;
    function deliver() {
      if (cookie('cookieConsent') !== 'accepted') return;
      tries++;
      fetch(endpoint, { method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(event) })
        .then(function (response) {
          if (!response.ok) throw new Error('Visit not accepted');
          return response.json();
        }).then(function (result) {
          if (!result.accepted) throw new Error('Visit not recorded');
        }).catch(function () {
          // A retry keeps the same event ID: a lost response cannot double-count.
          if (tries < 3) setTimeout(deliver, tries * 1500);
        });
    }
    deliver();
  }
  document.addEventListener('orbain:consent', init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
