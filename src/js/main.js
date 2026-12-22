/**
 * Eye Contact Optical Clinic — Shared UI, Reviews, Carousels,
 * Appointment Modal (RA 10173 compliant) & Cookie Consent Controller
 */

const FALLBACK_REVIEWS = [
  {
    id: "review-1",
    name: "Atty. Asherah Sedillo",
    rating: 5,
    source: "Verified Facebook Review",
    image: "public/images/reviews/reviewer_1.jpg",
    quote:
      "Dr. Neng has been taking care of my eyes' health for years! She is so patient, kind, wonderful and so helpful when it comes to choosing frames. I will never go anywhere else! Thank you, Doc! You're the BEST!"
  },
  {
    id: "review-2",
    name: "Ms. Hanna Francesca Bonita",
    rating: 5,
    source: "Verified Facebook Review",
    image: "public/images/reviews/reviewer_2.jpg",
    quote:
      "Best eye care center. My entire family goes here and we always get the best experience each time we visit. They got a wide range of frames with the latest trends that can fit your style."
  },
  {
    id: "review-3",
    name: "Ms. Maliksha Thomas",
    rating: 5,
    source: "Verified Facebook Review",
    image: "public/images/reviews/reviewer_3.jpg",
    quote:
      "Thank you so much Doc Neng! Thanks for the fantastic care you provide me. Your expertise and professionalism are truly exceptional. I highly recommend you to anyone seeking top-notch eye care!"
  }
];

const COOKIE_STORAGE_KEY = "eco_cookie_preferences_v1";

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* 1. Sticky Navbar & Mobile Menu */
function initNavbar() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector("[data-mobile-toggle]");
  const drawer = document.querySelector("[data-mobile-drawer]");

  if (header) {
    const syncScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
  }

  if (toggle && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const isOpen = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    drawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", closeDrawer);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  }
}

/* 2. Reveal Hook (Handled by GSAP ScrollTrigger in src/js/scroll-animations.js) */
function initReveals() {
  // Progressive no-op: elements remain visible if module scripts do not run.
}

/* 3. Horizontal Carousels (Frames & Patients) */
function initCarousels() {
  document.querySelectorAll("[data-carousel]").forEach((root) => {
    const track = root.querySelector("[data-carousel-track]");
    const prevBtn = root.querySelector("[data-carousel-prev]");
    const nextBtn = root.querySelector("[data-carousel-next]");
    const statusEl = root.querySelector("[data-carousel-status]");
    if (!track) return;

    const cards = Array.from(track.children);
    const total = cards.length;

    const getStepWidth = () => {
      if (!cards[0]) return 320;
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap || "22") || 22;
      return cards[0].getBoundingClientRect().width + gap;
    };

    const updateState = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth - 4);
      const step = getStepWidth();
      const index = Math.min(total, Math.max(1, Math.round(track.scrollLeft / step) + 1));

      if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll;
      if (statusEl) {
        statusEl.textContent = track.scrollLeft >= maxScroll && total > 1
          ? `${total} / ${total}`
          : `${index} / ${total}`;
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        track.scrollBy({
          left: -getStepWidth(),
          behavior: prefersReducedMotion() ? "auto" : "smooth"
        });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        track.scrollBy({
          left: getStepWidth(),
          behavior: prefersReducedMotion() ? "auto" : "smooth"
        });
      });
    }

    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        nextBtn?.click();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevBtn?.click();
      }
    });

    track.addEventListener("scroll", updateState, { passive: true });
    window.addEventListener("resize", updateState, { passive: true });
    requestAnimationFrame(updateState);
  });
}

/* 4. Verified Patient Reviews Renderer (src/data/reviews.json) */
function createStarIcons(count) {
  const safeCount = Math.max(1, Math.min(5, Number(count) || 5));
  let stars = "";
  for (let i = 0; i < safeCount; i += 1) {
    stars += `<svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.17 3.604a1 1 0 00.95.69h3.788c.969 0 1.371 1.24.588 1.81l-3.064 2.227a1 1 0 00-.364 1.118l1.17 3.604c.3.921-.755 1.688-1.54 1.118l-3.065-2.227a1 1 0 00-1.175 0l-3.065 2.227c-.784.57-1.838-.197-1.539-1.118l1.17-3.604a1 1 0 00-.364-1.118L2.517 9.031c-.783-.57-.38-1.81.588-1.81h3.789a1 1 0 00.95-.69l1.205-3.604z"/></svg>`;
  }
  return stars;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function renderReviewCards(container, reviews) {
  container.innerHTML = reviews
    .map(
      (item) => `
      <article class="review-card">
        <div>
          <div class="review-stars" role="img" aria-label="${Number(item.rating) || 5} out of 5 stars">
            ${createStarIcons(item.rating)}
          </div>
          <blockquote class="review-quote">“${escapeHtml(item.quote)}”</blockquote>
        </div>
        <div class="review-author">
          <div class="review-avatar">
            <img
              src="${escapeHtml(item.image)}"
              alt="Portrait of ${escapeHtml(item.name)}"
              class="object-cover object-top"
              width="54"
              height="54"
              loading="lazy"
            />
          </div>
          <div>
            <div class="review-author-name">${escapeHtml(item.name)}</div>
            <div class="review-author-meta">${escapeHtml(item.source || "Verified Patient")}</div>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

async function initReviews() {
  const container = document.getElementById("reviews-grid");
  if (!container) return;

  try {
    const response = await fetch("src/data/reviews.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const reviews = await response.json();
    if (Array.isArray(reviews) && reviews.length > 0) {
      renderReviewCards(container, reviews);
      document.dispatchEvent(new CustomEvent("eco:reviews-rendered"));
      return;
    }
  } catch (_err) {
    // Fallback used seamlessly if inspected directly via file:// protocol
  }
  renderReviewCards(container, FALLBACK_REVIEWS);
  document.dispatchEvent(new CustomEvent("eco:reviews-rendered"));
}

/* 5. Appointment Request Modal (RA 10173 Data Privacy Consent) */
function initAppointmentModal() {
  const backdrop = document.getElementById("appointment-modal");
  if (!backdrop) return;

  const form = document.getElementById("appointment-form");
  const serviceSelect = document.getElementById("appt-service");
  const consentCheckbox = document.getElementById("appt-consent");
  const errorBox = document.getElementById("appt-error");
  const confirmationBox = document.getElementById("appt-confirmation");
  const summaryBox = document.getElementById("appt-summary");
  const mailtoBtn = document.getElementById("appt-mailto-link");
  const resetBtn = document.getElementById("appt-reset-btn");

  let lastTrigger = null;

  const openModal = (presetService, triggerEl) => {
    lastTrigger = triggerEl || document.activeElement;
    if (form && confirmationBox) {
      form.style.display = "flex";
      confirmationBox.classList.remove("is-visible");
    }
    if (errorBox) {
      errorBox.classList.remove("is-visible");
      errorBox.textContent = "";
    }
    if (presetService && serviceSelect) {
      const match = Array.from(serviceSelect.options).find(
        (opt) => opt.value.toLowerCase() === presetService.toLowerCase()
      );
      if (match) serviceSelect.value = match.value;
    }

    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    const firstInput = backdrop.querySelector("input, select");
    setTimeout(() => firstInput?.focus(), 40);
  };

  const closeModal = () => {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastTrigger?.focus?.();
  };

  document.querySelectorAll("[data-open-appointment]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn.getAttribute("data-service"), btn);
    });
  });

  backdrop.querySelectorAll("[data-close-appointment]").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
      closeModal();
    }
  });

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("appt-name")?.value.trim() || "";
      const phone = document.getElementById("appt-phone")?.value.trim() || "";
      const date = document.getElementById("appt-date")?.value.trim() || "";
      const time = document.getElementById("appt-time")?.value.trim() || "";
      const service = serviceSelect?.value || "Comprehensive Eye Check-Up";
      const notes = document.getElementById("appt-notes")?.value.trim() || "";

      if (!name || !phone) {
        errorBox.textContent = "Please enter your full name and mobile contact number.";
        errorBox.classList.add("is-visible");
        return;
      }

      if (!consentCheckbox?.checked) {
        errorBox.textContent =
          "Please confirm consent under RA 10173 (Data Privacy Act of 2012) before submitting your inquiry.";
        errorBox.classList.add("is-visible");
        consentCheckbox?.focus();
        return;
      }

      errorBox.classList.remove("is-visible");

      const dateLabel = date || "Walk-in / Flexible Date";
      const timeLabel = time || "Clinic Hours";

      if (summaryBox) {
        summaryBox.innerHTML = `
          <div><strong>Patient / Organization:</strong> ${escapeHtml(name)}</div>
          <div><strong>Contact Number:</strong> ${escapeHtml(phone)}</div>
          <div><strong>Service Requested:</strong> ${escapeHtml(service)}</div>
          <div><strong>Preferred Schedule:</strong> ${escapeHtml(dateLabel)} (${escapeHtml(timeLabel)})</div>
          ${notes ? `<div><strong>Notes:</strong> ${escapeHtml(notes)}</div>` : ""}
        `;
      }

      const subject = encodeURIComponent(`Appointment Request: ${service} — ${name}`);
      const body = encodeURIComponent(
        [
          "Hello Eye Contact Optical Clinic,",
          "",
          "I would like to request an appointment / inquiry:",
          `- Name / Organization: ${name}`,
          `- Contact Number: ${phone}`,
          `- Service: ${service}`,
          `- Preferred Date & Time: ${dateLabel} (${timeLabel})`,
          notes ? `- Additional Notes: ${notes}` : null,
          "",
          "Consent confirmed under RA 10173 (Data Privacy Act of 2012)."
        ]
          .filter(Boolean)
          .join("\n")
      );

      if (mailtoBtn) {
        mailtoBtn.setAttribute("href", `mailto:eyecontactopticalshop@gmail.com?subject=${subject}&body=${body}`);
      }

      form.style.display = "none";
      confirmationBox?.classList.add("is-visible");
    });
  }

  resetBtn?.addEventListener("click", () => {
    form?.reset();
    if (form) form.style.display = "flex";
    confirmationBox?.classList.remove("is-visible");
  });
}

/* 6. Non-Blocking Cookie Consent Banner, Cookie Settings Modal & Privacy-Gated Facebook Embed */
const FB_PAGE_URL = "https://www.facebook.com/eyecontactoptical";
// Use compact official Page Header mode (no tabs=timeline) so Meta never renders a
// blank 500px white box when third-party cookies are restricted or logged out.
const FB_PLUGIN_HEADER_SRC =
  "https://www.facebook.com/plugins/page.php?href=" +
  encodeURIComponent(FB_PAGE_URL) +
  "&tabs=&width=500&height=130&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=false";

function mountFacebookEmbed(slot) {
  if (!slot || slot.dataset.fbLoaded === "true") return;
  slot.dataset.fbLoaded = "true";
  slot.innerHTML = `
    <div class="fb-embed-frame-wrap">
      <div class="fb-header-iframe-box">
        <iframe
          src="${FB_PLUGIN_HEADER_SRC}"
          class="fb-embed-iframe-compact"
          title="Eye Contact Optical Official Facebook Page"
          scrolling="no"
          frameborder="0"
          allowfullscreen="true"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          loading="lazy"
        ></iframe>
      </div>
      <div class="fb-highlights-list">
        <a href="${FB_PAGE_URL}" target="_blank" rel="noopener noreferrer" class="fb-highlight-item">
          <div class="fb-highlight-title">Nature’s Spring Corporate Eye Care Outreach</div>
          <div class="fb-highlight-desc">On-site autorefraction, trial-frame testing, and employee eyewear fitting led by Doc Neng.</div>
        </a>
        <a href="${FB_PAGE_URL}" target="_blank" rel="noopener noreferrer" class="fb-highlight-item">
          <div class="fb-highlight-title">Accessible Bundle Tiers &amp; Seasonal Upgrades</div>
          <div class="fb-highlight-desc">Check Facebook for active promo inclusions (past tiers around ₱499 &amp; ₱1,999 plus anniversary upgrades).</div>
        </a>
        <a href="${FB_PAGE_URL}" target="_blank" rel="noopener noreferrer" class="fb-highlight-item">
          <div class="fb-highlight-title">Free Lifetime Cleaning &amp; Adjustments</div>
          <div class="fb-highlight-desc">Drop by Door 9, ALECKS Building in Toril for complimentary cleaning, screw tightening, and fitting.</div>
        </a>
      </div>
      <div class="fb-embed-footer">
        <span>Meta hides full post feeds in embedded previews when logged out</span>
        <a href="${FB_PAGE_URL}" target="_blank" rel="noopener noreferrer" class="text-link">See Full Posts on Facebook</a>
      </div>
    </div>
  `;
}

function initCookieCompliance() {
  const banner = document.getElementById("cookie-banner");
  const modal = document.getElementById("cookie-modal");
  const prefToggle = document.getElementById("cookie-pref-ui");
  const mediaToggle = document.getElementById("cookie-pref-media");
  const saveStatus = document.getElementById("cookie-save-feedback");
  const fbSlot = document.getElementById("fb-embed-slot");
  const fbLoadBtn = document.getElementById("fb-load-btn");

  const readPrefs = () => {
    try {
      const raw = localStorage.getItem(COOKIE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_e) {
      return null;
    }
  };

  const writePrefs = (prefs) => {
    const record = {
      essential: true,
      uiPreferences: Boolean(prefs.uiPreferences),
      embeddedMedia: Boolean(prefs.embeddedMedia),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(record));
    } catch (_e) {
      // Ignore storage restrictions in private browsing
    }
    banner?.classList.remove("is-visible");
    if (record.embeddedMedia && fbSlot) {
      mountFacebookEmbed(fbSlot);
    }
    return record;
  };

  const existing = readPrefs();
  if (!existing && banner) {
    banner.classList.add("is-visible");
  }
  if (existing?.embeddedMedia && fbSlot) {
    mountFacebookEmbed(fbSlot);
  }

  // Click-to-load Facebook Page Plugin button
  fbLoadBtn?.addEventListener("click", () => {
    mountFacebookEmbed(fbSlot);
  });

  document.querySelectorAll("[data-cookie-accept-all]").forEach((btn) => {
    btn.addEventListener("click", () => {
      writePrefs({ uiPreferences: true, embeddedMedia: false });
      closeCookieModal();
    });
  });

  document.querySelectorAll("[data-cookie-essential]").forEach((btn) => {
    btn.addEventListener("click", () => {
      writePrefs({ uiPreferences: false, embeddedMedia: false });
      closeCookieModal();
    });
  });

  let lastFocus = null;

  function openCookieModal(trigger) {
    if (!modal) return;
    lastFocus = trigger || document.activeElement;
    const current = readPrefs();
    if (prefToggle) {
      prefToggle.checked = current ? Boolean(current.uiPreferences) : true;
    }
    if (mediaToggle) {
      mediaToggle.checked = current ? Boolean(current.embeddedMedia) : false;
    }
    if (saveStatus) saveStatus.textContent = "";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCookieModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastFocus?.focus?.();
  }

  document.querySelectorAll("[data-open-cookies]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openCookieModal(btn);
    });
  });

  modal?.querySelectorAll("[data-close-cookies]").forEach((btn) => {
    btn.addEventListener("click", closeCookieModal);
  });

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeCookieModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("is-open")) {
      closeCookieModal();
    }
  });

  const saveBtn = document.getElementById("cookie-save-btn");
  saveBtn?.addEventListener("click", () => {
    writePrefs({
      uiPreferences: Boolean(prefToggle?.checked),
      embeddedMedia: Boolean(mediaToggle?.checked)
    });
    if (saveStatus) {
      saveStatus.textContent = "Preferences saved.";
    }
    setTimeout(closeCookieModal, 320);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initReveals();
  initCarousels();
  initReviews();
  initAppointmentModal();
  initCookieCompliance();
});
