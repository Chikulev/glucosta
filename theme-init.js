try {
  var t = localStorage.getItem('glucosta_portal_theme');
  if (t === 'glass' || t === 'graphite' || t === 'summer' || t === 'asphalt') {
    document.documentElement.setAttribute('data-ltheme', t);
  }
} catch (e) {}
