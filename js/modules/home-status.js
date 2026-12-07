const DAY_MS = 86_400_000;
const WEATHER_REFRESH_MS = 15 * 60_000;
const WORLD_BOUNDS = [[-59, -178], [79, 178]];
const TILE_BOUNDS = [[-85.05112878, -180], [85.05112878, 180]];

export function getSiteRuntime(sinceYear, now = Date.now()) {
  const elapsed = Math.max(0, now - new Date(sinceYear, 0, 1).getTime());
  return {
    days: Math.floor(elapsed / DAY_MS),
    hours: Math.floor(elapsed / 3_600_000) % 24,
    minutes: Math.floor(elapsed / 60_000) % 60
  };
}

const WEATHER_CONDITIONS = new Map([
  [0, "晴"], [1, "大部晴朗"], [2, "局部多云"], [3, "阴"],
  [45, "雾"], [48, "雾凇"], [51, "小毛毛雨"], [53, "毛毛雨"], [55, "大毛毛雨"],
  [56, "冻毛毛雨"], [57, "冻毛毛雨"], [61, "小雨"], [63, "中雨"], [65, "大雨"],
  [66, "冻雨"], [67, "冻雨"], [71, "小雪"], [73, "中雪"], [75, "大雪"],
  [77, "雪粒"], [80, "小阵雨"], [81, "阵雨"], [82, "强阵雨"],
  [85, "小阵雪"], [86, "强阵雪"], [95, "雷雨"], [96, "雷雨伴冰雹"], [99, "雷雨伴冰雹"]
]);

const clockFormatter = new Intl.DateTimeFormat("zh-CN", {
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});
const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  month: "long", day: "numeric", weekday: "long"
});

export function renderHomeStatus() {
  return `
    <div class="home-bottom-panels" data-home-status>
      <section class="home-status-card side-card" aria-labelledby="home-status-title">
        <h2 class="section-title" id="home-status-title">此刻</h2>
        <dl class="home-status-metrics">
          <div>
            <dt>本地时间</dt>
            <dd class="home-status-clock"><time data-local-clock></time></dd>
            <dd class="home-status-note" data-local-date></dd>
          </div>
          <div>
            <dt>当前天气</dt>
            <dd class="home-status-weather">
              <span class="home-status-temperature" data-weather-temperature>—</span>
              <span data-weather-condition></span>
            </dd>
            <dd class="home-status-note" data-weather-place>等待加载天气</dd>
          </div>
          <div class="home-status-runtime">
            <dt>站点运行时间</dt>
            <dd class="home-status-runtime-value" data-site-runtime></dd>
            <dd class="home-status-note" data-site-start></dd>
          </div>
        </dl>
        <a class="home-status-credit" href="https://open-meteo.com/" target="_blank" rel="noopener">
          天气数据由 Open-Meteo 提供
        </a>
      </section>

      <section class="home-map-card side-card" aria-labelledby="home-map-title">
        <div class="home-status-map-header">
          <h2 class="section-title" id="home-map-title">世界地图</h2>
          <div class="home-status-map-actions">
            <button type="button" class="home-map-reset" data-world-reset disabled>世界视图</button>
            <button type="button" class="home-map-reset" data-owner-location disabled>站主位置</button>
          </div>
        </div>
        <div class="home-map-view">
          <div class="home-map-canvas" role="region" aria-label="可缩放的世界地图" data-home-map></div>
          <p class="home-map-message" data-map-message>正在加载地图…</p>
        </div>
        <div class="home-map-distance">
          <button type="button" class="home-map-locate" data-map-distance disabled>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>
            </svg>
            测距
          </button>
          <p class="home-status-note home-map-location" role="status" data-location-message></p>
        </div>
      </section>
    </div>
  `;
}

export function mountHomeStatus(section, { sinceYear, defaultWeather, ownerLocation }) {
  const find = (attribute) => section.querySelector(`[data-${attribute}]`);
  const clock = find("local-clock");
  const date = find("local-date");
  const runtime = find("site-runtime");
  const weatherTemp = find("weather-temperature");
  const weatherText = find("weather-condition");
  const weatherPlace = find("weather-place");
  const mapHost = find("home-map");
  const statusCard = section.querySelector(".home-status-card");
  const mapCard = section.querySelector(".home-map-card");
  const mapMessage = find("map-message");
  const measure = find("map-distance");
  const findOwner = find("owner-location");
  const resetMap = find("world-reset");
  const locationMessage = find("location-message");
  const lifetime = new AbortController();
  const ownerCoordinates = ownerLocation ? [ownerLocation.latitude, ownerLocation.longitude] : null;
  let weatherRequest;
  let weatherTimer;
  let weatherLocation = defaultWeather;
  let mapPromise;
  let map;
  let ownerMarker;
  let visitorMarker;
  let distanceGlow;
  let distanceLine;
  let distanceLabel;
  let observer;

  function tick() {
    const now = new Date();
    clock.textContent = clockFormatter.format(now);
    clock.dateTime = now.toISOString();
    const nextDate = dateFormatter.format(now);
    if (date.textContent !== nextDate) date.textContent = nextDate;
    const { days, hours, minutes } = getSiteRuntime(sinceYear, now.getTime());
    const duration = `${days.toLocaleString("zh-CN")} 天 ${hours} 小时 ${minutes} 分`;
    if (runtime.textContent !== duration) runtime.textContent = duration;
  }

  async function refreshWeather() {
    weatherRequest?.abort();
    const request = new AbortController();
    weatherRequest = request;
    const place = weatherLocation;
    weatherPlace.textContent = `${place.label} · 正在更新`;
    weatherTemp.textContent = "—";
    weatherText.textContent = "";
    const deadline = setTimeout(() => request.abort(), 10_000);
    try {
      const url = new URL("https://api.open-meteo.com/v1/forecast");
      url.search = new URLSearchParams({
        latitude: place.latitude.toFixed(2),
        longitude: place.longitude.toFixed(2),
        current: "temperature_2m,weather_code",
        timezone: "auto"
      });
      const response = await fetch(url, { signal: request.signal });
      if (!response.ok) throw new Error("Weather service unavailable");
      const { current } = await response.json();
      if (!Number.isFinite(current?.temperature_2m)) throw new Error("Missing temperature");
      if (lifetime.signal.aborted || request !== weatherRequest) return;
      weatherTemp.textContent = `${Math.round(current.temperature_2m)}°C`;
      weatherText.textContent = WEATHER_CONDITIONS.get(current.weather_code) ?? "";
      weatherPlace.textContent = place.label;
    } catch {
      if (!lifetime.signal.aborted && request === weatherRequest) {
        weatherPlace.textContent = `${place.label} · 天气暂不可用`;
      }
    } finally {
      clearTimeout(deadline);
    }
  }

  function create3DPinIcon(L, role) {
    const isOwner = role === "owner";
    return L.divIcon({
      className: `home-map-3d-pin ${isOwner ? "is-owner" : "is-visitor"}`,
      html: `
        <span class="pin-pulse" aria-hidden="true"></span>
        <span class="pin-pulse pin-pulse-delay" aria-hidden="true"></span>
        <span class="pin-shadow" aria-hidden="true"></span>
        <span class="pin-body" aria-hidden="true">
          <span class="pin-head"><span class="pin-core"></span></span>
          <span class="pin-stem"></span>
        </span>
      `,
      iconSize: [34, 42],
      iconAnchor: [17, 38],
      tooltipAnchor: [0, -34]
    });
  }

  function showWorld() {
    map?.setView([32, 106], 3, { animate: false });
  }

  function showOwner() {
    map.setView(ownerCoordinates, Math.min(11, map.getMaxZoom()), { animate: false });
    ownerMarker.openTooltip();
  }

  function ensureMap() {
    mapPromise ??= import("../vendor/leaflet/leaflet.js").then(() => {
      if (lifetime.signal.aborted) return null;
      const L = window.L;
      map = L.map(mapHost, {
        zoomControl: false,
        minZoom: 3,
        maxZoom: 18,
        maxBounds: [[-82, -210], [82, 210]],
        maxBoundsViscosity: 0.7,
        scrollWheelZoom: true,
        worldCopyJump: true,
        zoomSnap: 1,
        zoomDelta: 1
      });
      L.control.zoom({ zoomInTitle: "放大地图", zoomOutTitle: "缩小地图" }).addTo(map);
      showWorld();
      resetMap.disabled = false;
      if (ownerCoordinates) {
        const label = document.createElement("span");
        label.textContent = ownerLocation.label ? `站主 · ${ownerLocation.label}` : "站主位置";
        ownerMarker = L.marker(ownerCoordinates, {
          icon: create3DPinIcon(L, "owner")
        }).bindTooltip(label, { direction: "top" }).addTo(map);
        findOwner.disabled = false;
      }
      const basePane = map.createPane("worldBase");
      basePane.style.zIndex = "190";
      const TILE_PROVIDERS = [
        {
          url: "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=2&style=8&x={x}&y={y}&z={z}",
          options: {
            minZoom: 3,
            maxNativeZoom: 18,
            maxZoom: 18,
            subdomains: "1234",
            tileSize: 256,
            noWrap: false,
            referrerPolicy: "no-referrer",
            keepBuffer: 2,
            attribution: '&copy; <a href="https://ditu.amap.com/">高德地图</a>'
          }
        },
        {
          url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
          options: {
            minZoom: 2,
            maxNativeZoom: 19,
            maxZoom: 18,
            subdomains: "abcd",
            noWrap: false,
            referrerPolicy: "strict-origin",
            keepBuffer: 2,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          }
        },
        {
          url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          options: {
            minZoom: 2,
            maxNativeZoom: 19,
            maxZoom: 18,
            noWrap: false,
            referrerPolicy: "strict-origin",
            keepBuffer: 1,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          }
        }
      ];

      let landReady = false;
      let landFailed = false;
      let allTilesFailed = false;
      let providerIndex = 0;
      let activeTiles = null;

      function useLocalMap() {
        activeTiles?.remove();
        activeTiles = null;
        map.setMaxZoom(6);
      }

      function mountTileProvider(index) {
        if (lifetime.signal.aborted) return;
        activeTiles?.remove();
        const spec = TILE_PROVIDERS[index];
        if (!spec) {
          allTilesFailed = true;
          if (landReady) useLocalMap();
          else if (landFailed) mapMessage.textContent = "地图暂不可用";
          return;
        }

        let consecutiveErrors = 0;
        const layer = L.tileLayer(spec.url, spec.options);
        activeTiles = layer;

        layer.on("tileload", () => {
          consecutiveErrors = 0;
          mapMessage.hidden = true;
        });

        layer.on("tileerror", () => {
          if (activeTiles !== layer) return;
          consecutiveErrors += 1;
          if (consecutiveErrors >= 6) {
            providerIndex += 1;
            queueMicrotask(() => {
              if (!lifetime.signal.aborted && activeTiles === layer) {
                mountTileProvider(providerIndex);
              }
            });
          }
        });

        layer.addTo(map);
      }

      mountTileProvider(0);

      fetch(new URL("../../assets/maps/world-land.geojson", import.meta.url), { signal: lifetime.signal })
        .then((response) => {
          if (!response.ok) throw new Error("Local map unavailable");
          return response.json();
        })
        .then((land) => {
          if (lifetime.signal.aborted) return;
          L.geoJSON(land, {
            pane: "worldBase",
            interactive: false,
            attribution: '<a href="https://www.naturalearthdata.com/">Natural Earth</a>',
            style: { color: "#8dabac", weight: 0.8, fillColor: "#c8dfca", fillOpacity: 1 }
          }).addTo(map);
          landReady = true;
          mapMessage.hidden = true;
          if (allTilesFailed) useLocalMap();
        })
        .catch(() => {
          if (lifetime.signal.aborted) return;
          landFailed = true;
          if (allTilesFailed) mapMessage.textContent = "地图暂不可用";
        });
      return map;
    }).catch(() => {
      if (!lifetime.signal.aborted) mapMessage.textContent = "地图暂不可用";
      return null;
    });
    return mapPromise;
  }

  async function measureDistance() {
    if (!navigator.geolocation || !window.isSecureContext) {
      locationMessage.textContent = "当前环境无法定位，请用 HTTPS 或本地预览打开。";
      return;
    }
    measure.disabled = true;
    locationMessage.textContent = "正在获取你的位置…";
    const activeMap = await ensureMap();
    if (lifetime.signal.aborted) return;
    if (!activeMap) {
      measure.disabled = false;
      locationMessage.textContent = "地图暂不可用，请稍后重试。";
      return;
    }
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (lifetime.signal.aborted) return;
      measure.disabled = false;
      const L = window.L;
      const visitorCoordinates = [coords.latitude, coords.longitude];
      const distance = activeMap.distance(ownerCoordinates, visitorCoordinates);
      const formattedDistance = distance < 1000
        ? `${Math.round(distance)} 米`
        : `${(distance / 1000).toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 公里`;

      // Mark visitor position with 3D animated pin
      visitorMarker?.remove();
      const visitorTip = document.createElement("span");
      visitorTip.textContent = "访客 · 你的位置";
      visitorMarker = L.marker(visitorCoordinates, {
        icon: create3DPinIcon(L, "visitor")
      }).bindTooltip(visitorTip, { direction: "top" }).addTo(activeMap);

      // Draw luminous halo + animated dashed connecting line between owner and visitor
      distanceGlow?.remove();
      distanceGlow = L.polyline([ownerCoordinates, visitorCoordinates], {
        interactive: false,
        color: "#38bdf8",
        weight: 8,
        opacity: 0.24,
        lineCap: "round"
      }).addTo(activeMap);

      distanceLine?.remove();
      distanceLine = L.polyline([ownerCoordinates, visitorCoordinates], {
        className: "home-map-route-line",
        color: "#0284c7",
        weight: 2.8,
        opacity: 0.95,
        dashArray: "7 7",
        lineCap: "round"
      }).addTo(activeMap);

      // Place distance label at midpoint of the connecting line
      distanceLabel?.remove();
      const midLat = (ownerCoordinates[0] + visitorCoordinates[0]) / 2;
      const midLng = (ownerCoordinates[1] + visitorCoordinates[1]) / 2;
      const badgeEl = document.createElement("span");
      badgeEl.className = "home-map-distance-pill";
      badgeEl.textContent = `约 ${formattedDistance}`;
      distanceLabel = L.marker([midLat, midLng], {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: "home-map-distance-badge",
          html: badgeEl.outerHTML,
          iconSize: null
        })
      }).addTo(activeMap);

      // Fit both markers and connecting line cleanly into view
      const bounds = L.latLngBounds([ownerCoordinates, visitorCoordinates]);
      activeMap.fitBounds(bounds, {
        padding: [52, 52],
        maxZoom: Math.min(15, activeMap.getMaxZoom()),
        animate: false
      });

      locationMessage.textContent = `你与站主的直线距离约 ${formattedDistance}，已在地图上连线标出！`;
      weatherLocation = { label: "你的位置", latitude: coords.latitude, longitude: coords.longitude };
      void refreshWeather();
    }, (error) => {
      if (lifetime.signal.aborted) return;
      measure.disabled = false;
      locationMessage.textContent = error.code === 1
        ? "定位权限未开启，可在浏览器设置中允许后重试。"
        : "暂时无法获取位置，请稍后重试。";
    }, { timeout: 10_000, maximumAge: 60_000 });
  }

  function loadWeather() {
    void refreshWeather();
    weatherTimer = setInterval(refreshWeather, WEATHER_REFRESH_MS);
  }

  resetMap.addEventListener("click", showWorld, { signal: lifetime.signal });
  findOwner.addEventListener("click", showOwner, { signal: lifetime.signal });
  measure.addEventListener("click", measureDistance, { signal: lifetime.signal });
  measure.disabled = !ownerCoordinates;
  locationMessage.textContent = ownerCoordinates
    ? "来看看你离站主有多远吧！"
    : "站主位置待设置，将用于显示访客与站主的距离。";
  find("site-start").textContent = `自 ${sinceYear}-01-01 起累计`;
  tick();
  const clockTimer = setInterval(tick, 1000);

  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver((entries) => {
      if (lifetime.signal.aborted) return;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (entry.target === mapCard) void ensureMap();
        else loadWeather();
      }
    }, { rootMargin: "160px" });
    observer.observe(statusCard);
    observer.observe(mapCard);
  } else {
    void ensureMap();
    loadWeather();
  }

  return () => {
    lifetime.abort();
    weatherRequest?.abort();
    observer?.disconnect();
    clearInterval(clockTimer);
    clearInterval(weatherTimer);
    map?.remove();
  };
}
