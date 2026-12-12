/**
 * ViTai-Releases - Cozy Monoline Doodle Landing Page Script
 * Handles Light/Dark theme toggle, 3-tab app screenshot showcase,
 * split download dropdown, mandatory disclaimer modal, and mobile drawer.
 */

const APP_VERSION = "1.0.0";
const LEGACY_VERSION = "4.5.0";
const THEME_STORAGE_KEY = "vitai_releases_theme";
const DISCLAIMER_STORAGE_KEY = "vitai_disclaimer_accepted";

const SCREENSHOT_VIEWS = {
  ai: {
    label: "Nguồn AI",
    light: "assets/screenshots/rust-ai-light.png",
    dark: "assets/screenshots/rust-ai-dark.png",
  },
  settings: {
    label: "Cài đặt",
    light: "assets/screenshots/rust-settings-light.png",
    dark: "assets/screenshots/rust-settings-dark.png",
  },
  docs: {
    label: "Tài liệu RAG",
    light: "assets/screenshots/rust-docs-light.png",
    dark: "assets/screenshots/rust-docs-dark.png",
  },
};

let currentViewKey = "ai";
let previewTheme = "light";

document.addEventListener("DOMContentLoaded", () => {
  renderVersions();
  initTheme();
  initShowcase();
  initSplitDownloadDropdown();
  initDisclaimerModal();
  initMobileDrawer();
});

function renderVersions() {
  document.querySelectorAll("[data-rust-version]").forEach((el) => {
    el.textContent = `v${APP_VERSION}`;
  });
  document.querySelectorAll("[data-legacy-version]").forEach((el) => {
    el.textContent = `v${LEGACY_VERSION}`;
  });
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch (_) {}
  return "light";
}

function applyPageTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  previewTheme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (_) {}
  updateThemeButtons(theme);
  renderShowcaseImage();
}

function updateThemeButtons(theme) {
  const btn = document.getElementById("btn-theme-toggle");
  if (btn) {
    btn.setAttribute(
      "title",
      theme === "dark" ? "Chuyển sang nền Sáng (Milk Cream)" : "Chuyển sang nền Tối (Pure Black)"
    );
    btn.setAttribute(
      "aria-label",
      theme === "dark" ? "Chuyển sang nền sáng" : "Chuyển sang nền tối"
    );
    btn.innerHTML =
      theme === "dark"
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
}

function initTheme() {
  const initial = getSavedTheme();
  applyPageTheme(initial);

  const btn = document.getElementById("btn-theme-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const next =
        document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyPageTheme(next);
    });
  }
}

function renderShowcaseImage() {
  const entry = SCREENSHOT_VIEWS[currentViewKey] || SCREENSHOT_VIEWS.ai;
  const img = document.getElementById("showcase-img");
  const modeBtn = document.getElementById("btn-preview-theme");

  if (img) {
    img.src = previewTheme === "dark" ? entry.dark : entry.light;
    img.alt = `ViTai-Rust v${APP_VERSION}: ${entry.label} (${previewTheme === "dark" ? "Tối" : "Sáng"})`;
  }
  if (modeBtn) {
    modeBtn.textContent = previewTheme === "dark" ? "Ảnh: Tối" : "Ảnh: Sáng";
  }
}

function initShowcase() {
  const tabs = document.querySelectorAll("[data-showcase-tab]");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentViewKey = btn.getAttribute("data-showcase-tab") || "ai";
      tabs.forEach((t) => t.classList.toggle("active", t === btn));
      renderShowcaseImage();
    });
  });

  const modeBtn = document.getElementById("btn-preview-theme");
  if (modeBtn) {
    modeBtn.addEventListener("click", () => {
      previewTheme = previewTheme === "dark" ? "light" : "dark";
      renderShowcaseImage();
    });
  }

  renderShowcaseImage();
}

function initSplitDownloadDropdown() {
  const wrappers = document.querySelectorAll("[data-split-dl]");
  const closeAll = () => {
    wrappers.forEach((wrap) => {
      const btn = wrap.querySelector(".split-dl-toggle");
      const menu = wrap.querySelector(".split-dl-menu");
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (menu) menu.classList.remove("open");
    });
  };

  wrappers.forEach((wrap) => {
    const btn = wrap.querySelector(".split-dl-toggle");
    const menu = wrap.querySelector(".split-dl-menu");
    if (!btn || !menu) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !menu.classList.contains("open");
      closeAll();
      if (willOpen) {
        menu.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element) || !target.closest("[data-split-dl]")) {
      closeAll();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });
}

function initDisclaimerModal() {
  const modal = document.getElementById("disclaimer-modal");
  if (!modal) return;

  try {
    if (localStorage.getItem(DISCLAIMER_STORAGE_KEY)) {
      modal.classList.remove("active");
      return;
    }
  } catch (_) {}

  const check = document.getElementById("disclaimer-confirm-check");
  const acceptBtn = document.getElementById("disclaimer-accept-btn");

  document.body.style.overflow = "hidden";
  modal.classList.add("active");

  if (check && acceptBtn) {
    acceptBtn.disabled = !check.checked;
    check.addEventListener("change", () => {
      acceptBtn.disabled = !check.checked;
    });
    acceptBtn.addEventListener("click", () => {
      if (!check.checked) return;
      try {
        localStorage.setItem(
          DISCLAIMER_STORAGE_KEY,
          JSON.stringify({ accepted: true, timestamp: new Date().toISOString() })
        );
      } catch (_) {}
      modal.classList.remove("active");
      document.body.style.overflow = "";
    });
  }
}

function initMobileDrawer() {
  const drawer = document.getElementById("mobile-drawer");
  const openBtn = document.getElementById("burger-trigger");
  const closeBtn = document.getElementById("drawer-close");
  if (!drawer || !openBtn || !closeBtn) return;

  openBtn.addEventListener("click", () => {
    drawer.classList.add("open");
    document.body.style.overflow = "hidden";
  });

  const close = () => {
    drawer.classList.remove("open");
    document.body.style.overflow = "";
  };

  closeBtn.addEventListener("click", close);
  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", close);
  });
}
