(function () {
  // İzin verilen alan adları
  const allowedHosts = [
    'blogger.com',
    'script.google.com',
    'google.com',
    'googleapis.com',
    'gstatic.com',
    'google-analytics.com',
    'googletagmanager.com',
    'unpkg.com',
    'tile.openstreetmap.org',
    'blogspot.com',
    'ahsenulamel.com'
  ];

  function isAllowed(url) {
    try {
      const parsedUrl = new URL(url, window.location.href);
      const hostname = parsedUrl.hostname.toLowerCase();
      const pathname = parsedUrl.pathname;

      // Mevcut sayfa bir etiket sayfası mı?
      const isLabelPage =
        window.location.pathname.startsWith('/search/label/');

      // İstek bir arama sorgusu mu?
      const isQuerySearch =
        pathname === '/search' && parsedUrl.searchParams.has('q');

      // Arama/etiket sayfalarında blogspot.com'a izin verme
      const isRestrictedSearchPage = isLabelPage || isQuerySearch;
      const isBlogspotHost =
        hostname === 'ahsenulamel.com' ||
        hostname.endsWith('.ahsenulamel.com');

      if (isRestrictedSearchPage && isBlogspotHost) {
        return false;
      }

      // jsDelivr'de yalnızca belirtilen paket yoluna izin ver
      if (
        hostname === 'cdn.jsdelivr.net' &&
        pathname.startsWith('/gh/ahsenulamel/')
      ) {
        return true;
      }

      return allowedHosts.some(function (host) {
        return hostname === host || hostname.endsWith('.' + host);
      });
    } catch (e) {
      return false;
    }
  }

  console.info(
    'İzin verilen kaynaklar dışındaki fetch ve XHR istekleri engelleniyor.'
  );

  const originalFetch = window.fetch;
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;

  // Fetch isteklerini denetle
  window.fetch = function (resource, options) {
    const url =
      typeof resource === 'string'
        ? resource
        : resource && resource.url;

    if (url && isAllowed(url)) {
      return originalFetch.apply(this, arguments);
    }

    // Engellenen fetch için reddedilmiş Promise döndür
    return Promise.reject(new TypeError('İstek engellendi.'));
  };

  // XMLHttpRequest isteklerini denetle
  XMLHttpRequest.prototype.open = function (method, url) {
    this._blockedRequest = !isAllowed(url);

    if (this._blockedRequest) {
      return;
    }

    return originalOpen.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function () {
    if (this._blockedRequest) {
      return;
    }

    return originalSend.apply(this, arguments);
  };
})();
