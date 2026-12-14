(function () {
  'use strict';
  if (!/^https?:$/.test(window.location.protocol)) return;
  if (!/\/index\.html$/i.test(window.location.pathname)) return;
  const target = new URL(window.location.href);
  target.pathname = target.pathname.replace(/index\.html$/i, '');
  window.location.replace(target.href);
})();
