(function () {
  if (!window.location.href.includes("/search")) {
    return;
  }

  console.warn("Tüm fetch ve XHR istekleri engellendi.");

  // fetch engelle
  window.fetch = function () {
    return new Promise(function () {
      /* bilinçli olarak hiç resolve/reject yok */
    });
  };

  // XMLHttpRequest engelle
  XMLHttpRequest.prototype.open = function () {};
  XMLHttpRequest.prototype.send = function () {};
})();
