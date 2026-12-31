import { CREDIT_SECTIONS, type CreditSection } from "../config/credits";

const SHORT_TAB_LABELS: Record<string, string> = {
  all: "All (279)",
  direct: "Active in Build",
  city: "The City",
  skies: "Skies",
  surfaces: "Surfaces",
  props: "Props",
  vehicles: "Vehicles",
  food: "Food",
  animals: "Animals",
  people: "People",
  clothes: "Clothes & Hair",
  movement: "Motion",
  sounds: "Sounds (108)",
  voices: "Voices",
  fonts: "Fonts (36)",
  software: "Software",
  licenses: "Licenses",
  gizmo: "Blender City",
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeHref(url: string | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("https://") || url.startsWith("http://")) return escapeHtml(url);
  return null;
}

export function initCreditsModal(): { setOpen: (open: boolean) => void } {
  const modal = document.getElementById("credits-modal");
  const backdrop = document.getElementById("credits-backdrop");
  const closeBtn = document.getElementById("btn-close-credits");
  const searchInput = document.getElementById("credits-search") as HTMLInputElement | null;
  const tabsEl = document.getElementById("credits-tabs");
  const bodyEl = document.getElementById("credits-body");
  if (!modal || !tabsEl || !bodyEl || !searchInput) {
    return { setOpen: () => {} };
  }

  let activeTab = "all";
  let query = "";

  const tabIds = ["all", ...CREDIT_SECTIONS.map((s) => s.id)];
  const tabButtons = new Map<string, HTMLButtonElement>();

  const renderSection = (sec: CreditSection, q: string): string => {
    const items = q
      ? sec.items.filter((it) => {
          const hay = `${it.name} ${it.creator ?? ""} ${it.license ?? ""} ${it.notes ?? ""} ${it.url ?? ""}`.toLowerCase();
          return hay.includes(q);
        })
      : sec.items;
    if (items.length === 0) return "";
    const isSingle = sec.id === "surfaces" || sec.id === "licenses";
    const badgeCls = sec.badge === "Active in Build" ? "active" : "ref";

    const cards = items
      .map((it) => {
        const href = safeHref(it.url);
        const titleHtml = href
          ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(it.name)} ↗</a>`
          : escapeHtml(it.name);
        const creatorHtml = it.creator ? `<span>${escapeHtml(it.creator)}</span>` : "";
        const licHtml = it.license ? `<span class="credit-lic">${escapeHtml(it.license)}</span>` : "";
        const notesHtml = it.notes ? `<div class="credit-notes">${escapeHtml(it.notes)}</div>` : "";
        return `<article class="credit-card">
          <div class="credit-name">${titleHtml}</div>
          ${creatorHtml || licHtml ? `<div class="credit-meta">${creatorHtml}${licHtml}</div>` : ""}
          ${notesHtml}
        </article>`;
      })
      .join("");

    return `<section class="credits-section">
      <div class="credits-sec-head">
        <h3 class="credits-sec-title">${escapeHtml(sec.title)}</h3>
        <span class="credits-badge ${badgeCls}">${escapeHtml(sec.badge)}</span>
      </div>
      <p class="credits-sec-desc">${escapeHtml(sec.description)}</p>
      <div class="credits-list ${isSingle ? "single-col" : ""}">${cards}</div>
    </section>`;
  };

  const render = () => {
    const q = query.trim().toLowerCase();
    const targetSections =
      activeTab === "all"
        ? CREDIT_SECTIONS
        : CREDIT_SECTIONS.filter((s) => s.id === activeTab);
    const html = targetSections.map((s) => renderSection(s, q)).filter(Boolean).join("");
    bodyEl.innerHTML =
      html || `<div class="credits-empty">No credits match “${escapeHtml(query)}”.</div>`;
    for (const [id, btn] of tabButtons.entries()) {
      btn.classList.toggle("active", id === activeTab);
    }
  };

  for (const id of tabIds) {
    const btn = document.createElement("button");
    btn.className = "credits-tab";
    btn.setAttribute("role", "tab");
    btn.textContent = SHORT_TAB_LABELS[id] ?? id;
    btn.addEventListener("click", () => {
      activeTab = id;
      render();
      bodyEl.scrollTop = 0;
    });
    tabsEl.appendChild(btn);
    tabButtons.set(id, btn);
  }

  let renderedOnce = false;
  const setOpen = (open: boolean) => {
    modal.classList.toggle("hidden", !open);
    if (open && !renderedOnce) {
      renderedOnce = true;
      render();
    }
    if (open) {
      bodyEl.scrollTop = 0;
    }
  };

  searchInput.addEventListener("input", () => {
    query = searchInput.value;
    render();
  });
  backdrop?.addEventListener("click", () => setOpen(false));
  closeBtn?.addEventListener("click", () => setOpen(false));
  window.addEventListener("keydown", (e) => {
    if (e.code === "Escape" && !modal.classList.contains("hidden")) {
      setOpen(false);
    }
  });

  document.getElementById("btn-credits")?.addEventListener("click", () => setOpen(true));
  document.getElementById("btn-cta-credits")?.addEventListener("click", () => setOpen(true));

  return { setOpen };
}
