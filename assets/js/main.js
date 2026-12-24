document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile navigation toggle
  const navToggle = document.getElementById("nav-toggle");
  const mainNav = document.querySelector(".main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Hero season switcher (Sommer / Winter)
  const seasonButtons = document.querySelectorAll(".season-btn");
  const heroImages = document.querySelectorAll(".hero-img");
  seasonButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      seasonButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      heroImages.forEach((img) => {
        img.classList.toggle("is-active", img.dataset.season === target);
      });
    });
  });

  // 3. Apartment thumbnail switchers
  document.querySelectorAll(".apt-gallery").forEach((gallery) => {
    const mainImg = gallery.querySelector(".apt-main-img");
    const thumbs = gallery.querySelectorAll(".apt-thumb");

    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const src = thumb.dataset.src;
        const alt = thumb.querySelector("img")?.alt || mainImg.alt;
        if (src && mainImg) {
          mainImg.src = src;
          mainImg.alt = alt;
        }
        thumbs.forEach((t) => t.classList.toggle("is-active", t === thumb));
      });
    });
  });

  // 4. Gallery category filter
  const filterTabs = document.querySelectorAll(".filter-tab");
  const galleryItems = document.querySelectorAll(".gallery-item");
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      galleryItems.forEach((item) => {
        const match = filter === "all" || item.dataset.category === filter;
        item.hidden = !match;
      });
    });
  });

  // 5. Lightbox for gallery & apartment main images
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  let activeList = [];
  let currentIndex = 0;

  function openLightbox(items, index) {
    activeList = items;
    currentIndex = index;
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function updateLightbox() {
    const entry = activeList[currentIndex];
    if (!entry) return;
    lightboxImg.src = entry.src;
    lightboxImg.alt = entry.caption || "";
    lightboxCaption.textContent = entry.caption || "";
  }

  function showNext(step) {
    if (!activeList.length) return;
    currentIndex = (currentIndex + step + activeList.length) % activeList.length;
    updateLightbox();
  }

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const visibleItems = Array.from(galleryItems)
        .filter((el) => !el.hidden)
        .map((el) => ({
          src: el.querySelector("img").src,
          caption: el.dataset.caption || el.querySelector("img").alt,
        }));
      const clickedSrc = item.querySelector("img").src;
      const idx = visibleItems.findIndex((v) => v.src === clickedSrc);
      openLightbox(visibleItems, Math.max(0, idx));
    });
  });

  document.querySelectorAll(".apt-main-wrap").forEach((wrap) => {
    wrap.addEventListener("click", () => {
      const gallery = wrap.closest(".apt-gallery");
      const thumbs = Array.from(gallery.querySelectorAll(".apt-thumb"));
      const items = thumbs.map((t) => ({
        src: t.dataset.src,
        caption: t.querySelector("img").alt,
      }));
      const currentSrc = wrap.querySelector(".apt-main-img").getAttribute("src");
      const idx = items.findIndex((i) => i.src === currentSrc);
      openLightbox(items, Math.max(0, idx));
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (prevBtn) prevBtn.addEventListener("click", () => showNext(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => showNext(1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showNext(-1);
    if (e.key === "ArrowRight") showNext(1);
  });

  // 6. Illustrated walking map route switcher
  const routeCards = document.querySelectorAll(".route-card");
  const svgPost = document.getElementById("svg-route-post");
  const svgKanzel = document.getElementById("svg-route-kanzelwand");
  const badgePost = document.getElementById("badge-post");
  const badgeKanzel = document.getElementById("badge-kanzelwand");

  if (routeCards.length && svgPost && svgKanzel) {
    routeCards.forEach((card) => {
      card.addEventListener("click", () => {
        const target = card.dataset.route;
        routeCards.forEach((c) => c.classList.toggle("is-active", c === card));

        const showPost = target === "post";
        svgPost.classList.toggle("is-highlighted", showPost);
        svgPost.classList.toggle("is-dimmed", !showPost);
        svgKanzel.classList.toggle("is-highlighted", !showPost);
        svgKanzel.classList.toggle("is-dimmed", showPost);

        if (badgePost) badgePost.classList.toggle("is-dimmed", !showPost);
        if (badgeKanzel) badgeKanzel.classList.toggle("is-dimmed", showPost);
      });
    });
  }

  // 7. Inquiry form -> mailto & clipboard helper
  const inquiryForm = document.getElementById("inquiry-form");
  const copyBtn = document.getElementById("copy-inquiry");
  const formStatus = document.getElementById("form-status");
  const aptSelect = document.getElementById("inq-apt");

  const isEn = document.documentElement.lang.toLowerCase().startsWith("en");

  // Pre-select apartment when clicking "Anfragen" / "Inquire" on an apartment card
  document.querySelectorAll(".apt-card").forEach((card) => {
    const title = card.querySelector("h3")?.textContent || "";
    const btn = card.querySelector('.apt-actions a[href="#kontakt"], .apt-actions a[href="#contact"]');
    if (btn && aptSelect) {
      btn.addEventListener("click", () => {
        if (title.includes("1")) {
          aptSelect.selectedIndex = 0;
        } else if (title.includes("2")) {
          aptSelect.selectedIndex = 1;
        }
      });
    }
  });

  function buildInquiryText() {
    const apt = document.getElementById("inq-apt")?.value || "";
    const guests = document.getElementById("inq-guests")?.value || "";
    const checkin = document.getElementById("inq-checkin")?.value || (isEn ? "flexible" : "noch offen");
    const checkout = document.getElementById("inq-checkout")?.value || (isEn ? "flexible" : "noch offen");
    const name = document.getElementById("inq-name")?.value.trim() || "";
    const email = document.getElementById("inq-email")?.value.trim() || "";
    const msg = document.getElementById("inq-message")?.value.trim() || "";

    const body = isEn
      ? [
          "Dear Tiefenbacher family,",
          "",
          "I would like to make a non-binding inquiry:",
          `- Apartment: ${apt}`,
          `- Guests: ${guests}`,
          `- Check-in: ${checkin}`,
          `- Check-out: ${checkout}`,
          `- Name: ${name}`,
          `- E-Mail: ${email}`,
          msg ? `\nMessage:\n${msg}` : "",
          "",
          "Thank you and best regards,",
          name,
        ].join("\n")
      : [
          "Guten Tag Familie Tiefenbacher,",
          "",
          "ich möchte gerne unverbindlich anfragen:",
          `- Wohnung: ${apt}`,
          `- Personen: ${guests}`,
          `- Anreise: ${checkin}`,
          `- Abreise: ${checkout}`,
          `- Name: ${name}`,
          `- E-Mail: ${email}`,
          msg ? `\nNachricht:\n${msg}` : "",
          "",
          "Vielen Dank und freundliche Grüße",
          name,
        ].join("\n");

    return {
      subject: isEn
        ? `Booking Inquiry Gästehaus Ebert (${apt})`
        : `Buchungsanfrage Gästehaus Ebert (${apt})`,
      body,
    };
  }

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const { subject, body } = buildInquiryText();
      const mailto = `mailto:martina.tiefenbacher@aon.at?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      if (formStatus) {
        formStatus.textContent = isEn
          ? "Your email client has been opened with the inquiry."
          : "Ihr E-Mail-Programm wurde mit der Anfrage geöffnet.";
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const { body } = buildInquiryText();
      try {
        await navigator.clipboard.writeText(body);
        if (formStatus) {
          formStatus.textContent = isEn
            ? "Inquiry text copied to clipboard (for email or WhatsApp)."
            : "Anfragetext in die Zwischenablage kopiert (für E-Mail oder WhatsApp).";
        }
      } catch {
        if (formStatus) {
          formStatus.textContent = isEn
            ? "Could not copy – please use 'Send inquiry via email'."
            : "Kopieren nicht möglich – bitte nutzen Sie 'Anfrage per E-Mail senden'.";
        }
      }
    });
  }

  // 8. Header scroll state & subtle scroll-reveal animations
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealTargets = document.querySelectorAll(
    ".highlight-item, .apt-card, .tip-card, .info-card, .testimonial-card, .pricing-note-box, .location-map-block"
  );

  if (!prefersReducedMotion && "IntersectionObserver" in window && revealTargets.length) {
    revealTargets.forEach((el) => el.classList.add("reveal"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // 9. Embedded Deskline Booking Modal (direct on site)
  const bookingModal = document.getElementById("booking-modal");
  const bookingClose = document.getElementById("booking-modal-close");
  const bookingLoading = document.getElementById("booking-loading");
  const bookingTriggers = document.querySelectorAll("[data-open-booking]");
  let desklineLoaded = false;

  function loadDesklineWidget() {
    if (desklineLoaded) return;
    desklineLoaded = true;

    window.dw = window.dw || function () {
      (window.dw.q = window.dw.q || []).push(arguments);
    };

    window.dw("settings", "01b742e7-fd6d-48d0-9636-4140efe0cf53", {
      target: "deskline-widget-target",
      lang: isEn ? "en" : "de",
      profileOverrides: [
        "general.navigation.visible=false",
        'accommodation.list.views.default="card"',
      ],
      context: {
        targetRoute: ["/unterkuenfte/KWT/5c23d1c8-87db-4026-9a46-07270117e75a/gaestehaus-ebert"],
      },
      allowScrollOnApplicationStart: false,
    });

    const script = document.createElement("script");
    script.src = "https://resc.deskline.net/DW5/start/KLEINWALS/01b742e7-fd6d-48d0-9636-4140efe0cf53/index.js";
    script.async = true;
    script.onload = () => {
      if (bookingLoading) bookingLoading.hidden = true;
    };
    document.head.appendChild(script);
  }

  function openBookingModal(e) {
    if (!bookingModal) return;
    e.preventDefault();
    bookingModal.hidden = false;
    document.body.style.overflow = "hidden";
    loadDesklineWidget();
  }

  function closeBookingModal() {
    if (!bookingModal) return;
    bookingModal.hidden = true;
    document.body.style.overflow = "";
  }

  bookingTriggers.forEach((btn) => btn.addEventListener("click", openBookingModal));
  if (bookingClose) bookingClose.addEventListener("click", closeBookingModal);
  if (bookingModal) {
    bookingModal.addEventListener("click", (e) => {
      if (e.target === bookingModal) closeBookingModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && bookingModal && !bookingModal.hidden) {
      closeBookingModal();
    }
  });
});
