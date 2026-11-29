(function () {
  // Consent and tracking do not depend on the footer request succeeding.
  ['cookieConsent', 'tracker'].forEach(function (name) {
    if (document.querySelector('script[data-orbain-loader="' + name + '"]')) return;
    var script = document.createElement('script');
    script.setAttribute('data-orbain-loader', name);
    script.src = '/js/' + name + '.js?v=20261129-3';
    script.async = false;
    (document.body || document.head).appendChild(script);
  });
  var footer = document.getElementById('footer');
  if (!footer) return;
  fetch('/components/footer.html?v=20261129-3')
    .then(function (response) { if (!response.ok) throw new Error('Footer unavailable'); return response.text(); })
    .then(function (html) { footer.innerHTML = html; })
    .catch(function () { console.error('No se ha podido cargar el pie de página.'); });
})();
