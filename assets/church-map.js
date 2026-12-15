(() => {
  const host = document.getElementById('church-map');
  const box = host.parentElement;
  const directions = document.getElementById('church-directions');
  const church = {
    address: Array.from(document.querySelectorAll('#church-address > span'), line => line.textContent).join(', '),
    position: { lat: 42.16836745, lng: -87.84687628 },
    name: { en: 'Light and Love Church', ko: '빛과 사랑의 교회' },
    directionsUrl: new URL('https://www.google.com/maps/dir/?api=1'),
  };
  church.directionsUrl.searchParams.set('destination', church.address);
  directions.href = church.directionsUrl.href;

  const label = document.createElement('span');
  label.className = 'church-map-marker-label';
  let marker;

  function updateLanguage() {
    const korean = document.documentElement.lang === 'ko';
    const name = korean ? church.name.ko : church.name.en;
    host.setAttribute('aria-label', korean ? `${name} 위치 지도` : `${name} location map`);
    label.textContent = name;
    if (marker) marker.title = name;
  }

  updateLanguage();
  new MutationObserver(updateLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });

  function loadMaps(apiKey) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const url = new URL('https://maps.googleapis.com/maps/api/js');
      url.search = new URLSearchParams({
        key: apiKey,
        v: 'quarterly',
        loading: 'async',
        callback: 'initChurchGoogleMaps',
        auth_referrer_policy: 'origin',
      });
      window.initChurchGoogleMaps = resolve;
      script.src = url.href;
      script.async = true;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function initializeMap() {
    let config;
    try {
      const response = await fetch('/api/church-map-config', { signal: AbortSignal.timeout(5000) });
      if (!response.ok) return;
      config = await response.json();
    } catch {
      return;
    }
    if (!config?.apiKey || !config.mapId) return;

    let failed = false;
    const timer = setTimeout(showFallback, 15000);

    function showFallback() {
      failed = true;
      clearTimeout(timer);
      box.classList.remove('is-ready');
    }

    window.gm_authFailure = showFallback;
    try {
      await loadMaps(config.apiKey);
      if (failed) return;
      const [{ Map }, { AdvancedMarkerElement }] = await Promise.all([
        google.maps.importLibrary('maps'),
        google.maps.importLibrary('marker'),
      ]);
      if (failed) return;

      const map = new Map(host, {
        center: church.position,
        zoom: 17,
        mapId: config.mapId,
        gestureHandling: 'cooperative',
        keyboardShortcuts: true,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        clickableIcons: false,
      });

      const pin = document.createElement('span');
      pin.className = 'church-map-marker-pin';
      pin.setAttribute('aria-hidden', 'true');
      const content = document.createElement('div');
      content.className = 'church-map-marker';
      content.append(label, pin);

      marker = new AdvancedMarkerElement({
        map,
        position: church.position,
        title: label.textContent,
        zIndex: 1,
      });
      marker.append(content);

      map.addListener('tilesloaded', () => {
        if (failed) return;
        if (!map.getMapCapabilities().isAdvancedMarkersAvailable) {
          showFallback();
          return;
        }
        clearTimeout(timer);
        box.classList.add('is-ready');
      });
    } catch {
      showFallback();
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      initializeMap();
    }, { rootMargin: '250px' });
    observer.observe(document.getElementById('contact'));
  }
})();
