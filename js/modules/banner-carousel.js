export const LIFE_BANNER_WALLPAPERS = {
  anime: [
    { file: "anime-banner/group-selfie", name: "晴空合照", position: "center 60%" },
    { file: "anime-banner/neon-rooftop", name: "霓虹天台", position: "center 16%", mobilePosition: "center calc(16% + 32px)" },
    { file: "anime-banner/sakura-shrine", name: "樱花神社", position: "center 3%", mobilePosition: "center calc(3% + 40px)" },
    { file: "anime-banner/fireworks-festival", name: "夏夜烟火", position: "center 12%", mobilePosition: "center calc(12% + 16px)" },
    { file: "anime-banner/sparkler", name: "夜色仙女棒", position: "center 18%" },
    { file: "anime-banner/meteor-city", name: "流星下的城市", position: "center 37%" }
  ],
  music: [
    // https://www.tswh.com.cn/news/6542/
    { file: "music-banner/eason-blue-stage", name: "陈奕迅 · FEAR and DREAMS", position: "center 18%" },
    // https://www.thefirsttimes.jp/news/0000792607/
    { file: "music-banner/milet-ray-of-water", name: "milet · Ray of Water", position: "center 56%" },
    // https://www.wenweipo.com/a/202507/25/AP688375a7e4b07aca9c38a594.html
    { file: "music-banner/eason-space-stage", name: "陈奕迅 · 太空舞台", position: "center 8%", mobilePosition: "58% center" },
    // https://vocalmagazine.jp/news/live/240321_milet/
    { file: "music-banner/milet-green-lights", name: "milet · GREEN LIGHTS", position: "center top" }
  ]
};

const ROTATION_INTERVAL_MS = 8000;
const icon = (path) => `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const playIcon = icon("M8 5l11 7-11 7z");
const pauseIcon = icon("M9 5v14m6-14v14");

export function renderBannerImages(wallpapers) {
  return wallpapers.map(({ file, position, mobilePosition = position }, index) => `
    <img class="subpage-banner-bg banner-carousel-image${index === 0 ? " is-active" : ""}"
      ${index === 0 ? 'fetchpriority="high" src' : "data-src"}="./assets/images/${file}.webp"
      style="--banner-image-position: ${position}; --banner-image-position-mobile: ${mobilePosition}" alt="" aria-hidden="true">`).join("");
}

export function renderBannerControls(wallpapers) {
  return `
    <div class="banner-carousel-control-row">
      <div class="banner-carousel-controls" role="group" aria-label="横幅图片轮播">
        <button type="button" data-banner-playback aria-label="暂停轮播" title="暂停轮播">${pauseIcon}</button>
        <button type="button" data-banner-step="-1" aria-label="上一张图片" title="上一张图片">${icon("m15 6-6 6 6 6")}</button>
        <div class="banner-carousel-dots">
          ${wallpapers.map(({ name }, index) => `
            <button type="button" data-banner-go="${index}" aria-label="第 ${index + 1} 张，${name}"
              title="${name}"${index === 0 ? ' aria-current="true"' : ""}></button>`).join("")}
        </div>
        <button type="button" data-banner-step="1" aria-label="下一张图片" title="下一张图片">${icon("m9 6 6 6-6 6")}</button>
      </div>
    </div>`;
}

export function mountBannerCarousel(banner) {
  const controls = banner.querySelector(".banner-carousel-controls");
  const playback = controls.querySelector("[data-banner-playback]");
  const slides = [...banner.querySelectorAll(".banner-carousel-image")];
  const dots = [...controls.querySelectorAll("[data-banner-go]")];
  const imageLoads = new Map();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !reducedMotion.matches;
  let visible = true;
  let active = 0;
  let target = 0;
  let request = 0;
  let timer;

  const wrap = (index) => (index + slides.length) % slides.length;

  function loadImage(index) {
    const existingLoad = imageLoads.get(index);
    if (existingLoad) return existingLoad;

    const image = slides[index];
    if (image.dataset.src) image.src = image.dataset.src;
    const load = image.decode().catch((error) => {
      imageLoads.delete(index);
      throw error;
    });
    imageLoads.set(index, load);
    return load;
  }

  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !document.hidden) {
      timer = setTimeout(() => showSlide(wrap(target + 1)), ROTATION_INTERVAL_MS);
    }
  }

  async function showSlide(index) {
    target = index;
    const currentRequest = ++request;
    schedule();

    try {
      await loadImage(index);
    } catch {
      // Keep the current wallpaper visible while another image can be selected.
      return;
    }
    if (currentRequest !== request) return;

    slides[active].classList.remove("is-active");
    dots[active].removeAttribute("aria-current");
    active = index;
    slides[active].classList.add("is-active");
    dots[active].setAttribute("aria-current", "true");
    if (playing) loadImage(wrap(active + 1)).catch(() => {});
    schedule();
  }

  function updatePlayback() {
    const label = playing ? "暂停轮播" : "开始轮播";
    playback.innerHTML = playing ? pauseIcon : playIcon;
    playback.setAttribute("aria-label", label);
    playback.title = label;
    schedule();
  }

  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button === playback) {
      playing = !playing;
      updatePlayback();
    } else if (button.dataset.bannerStep) {
      showSlide(wrap(target + Number(button.dataset.bannerStep)));
    } else {
      showSlide(Number(button.dataset.bannerGo));
    }
  });
  document.addEventListener("visibilitychange", schedule);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(banner);

  const syncMotionPreference = () => {
    playing = !reducedMotion.matches;
    updatePlayback();
  };
  reducedMotion.addEventListener("change", syncMotionPreference);
  updatePlayback();
  if (playing) loadImage(0).then(() => {
    if (request === 0) return loadImage(1);
  }).catch(() => {});

  return () => {
    ++request;
    clearTimeout(timer);
    observer.disconnect();
    document.removeEventListener("visibilitychange", schedule);
    reducedMotion.removeEventListener("change", syncMotionPreference);
  };
}
