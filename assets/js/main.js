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
});
