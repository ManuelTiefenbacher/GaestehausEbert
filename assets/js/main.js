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

  // 6. Interactive walking map (Leaflet + OpenStreetMap)
  const mapEl = document.getElementById("walking-map");
  if (mapEl && typeof L !== "undefined") {
    const coords = {
      home: [47.362517, 10.192153],
      post: [47.35902, 10.190253],
      kanzelwand: [47.35584, 10.184858],
    };

    const routePost = [
      [47.362533, 10.192019], [47.362292, 10.191956], [47.362114, 10.191947],
      [47.361996, 10.191956], [47.36182, 10.191914], [47.361475, 10.191806],
      [47.361287, 10.191783], [47.361146, 10.191637], [47.361029, 10.191496],
      [47.360869, 10.191226], [47.360642, 10.190787], [47.360535, 10.190601],
      [47.360426, 10.19041], [47.360276, 10.190191], [47.360201, 10.190135],
      [47.360113, 10.190084], [47.359995, 10.190058], [47.359948, 10.190086],
      [47.359893, 10.190211], [47.359743, 10.190196], [47.35955, 10.190206],
      [47.359411, 10.190212], [47.35929, 10.190198], [47.359142, 10.190146],
      [47.35911, 10.190245], [47.359043, 10.190191],
    ];

    const routeKanzelwand = [
      [47.362533, 10.192019], [47.362292, 10.191956], [47.362114, 10.191947],
      [47.361996, 10.191956], [47.36182, 10.191914], [47.361475, 10.191806],
      [47.361287, 10.191783], [47.361146, 10.191637], [47.361029, 10.191496],
      [47.360869, 10.191226], [47.360642, 10.190787], [47.360535, 10.190601],
      [47.360426, 10.19041], [47.360276, 10.190191], [47.360201, 10.190135],
      [47.360113, 10.190084], [47.359995, 10.190058], [47.359948, 10.190086],
      [47.359893, 10.190211], [47.359743, 10.190196], [47.35955, 10.190206],
      [47.359411, 10.190212], [47.35929, 10.190198], [47.359142, 10.190146],
      [47.359146, 10.189987], [47.358903, 10.189745], [47.358807, 10.189759],
      [47.358759, 10.189653], [47.358661, 10.189426], [47.358486, 10.189033],
      [47.35833, 10.188677], [47.358146, 10.18823], [47.35804, 10.18796],
      [47.357975, 10.187415], [47.357863, 10.187191], [47.357722, 10.186882],
      [47.357625, 10.186357], [47.357439, 10.18643], [47.357273, 10.186105],
      [47.357312, 10.1858], [47.357183, 10.185633], [47.356859, 10.185221],
      [47.356357, 10.184578], [47.356051, 10.184857], [47.355895, 10.184996],
    ];

    const map = L.map("walking-map", {
      scrollWheelZoom: false,
    }).setView([47.3595, 10.189], 15);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const makePin = (label, isDest = false) =>
      L.divIcon({
        className: "",
        html: `<div class="custom-map-pin${isDest ? " is-dest" : ""}">${label}</div>`,
        iconSize: [0, 0],
        iconAnchor: [55, 14],
      });

    L.marker(coords.home, { icon: makePin("Gästehaus Ebert") })
      .addTo(map)
      .bindPopup("<strong>Gästehaus Ebert</strong><br>Fellhornweg 9, 6991 Riezlern");

    L.marker(coords.post, { icon: makePin("Riezlern Post (6 Min.)", true) })
      .addTo(map)
      .bindPopup("<strong>Bushaltestelle Riezlern Post</strong><br>ca. 6 Min. zu Fuß (460 m)");

    L.marker(coords.kanzelwand, { icon: makePin("Kanzelwandbahn (15 Min.)", true) })
      .addTo(map)
      .bindPopup("<strong>Kanzelwandbahn Talstation</strong><br>ca. 15 Min. zu Fuß (1,1 km)");

    const linePost = L.polyline(routePost, {
      color: "#1e3a2f",
      weight: 5,
      opacity: 0.9,
    }).addTo(map);

    const lineKanzelwand = L.polyline(routeKanzelwand, {
      color: "#b36a3e",
      weight: 4,
      opacity: 0.45,
      dashArray: "7 7",
    }).addTo(map);

    map.fitBounds(lineKanzelwand.getBounds(), { padding: [40, 40] });

    const routeCards = document.querySelectorAll(".route-card");
    routeCards.forEach((card) => {
      card.addEventListener("click", () => {
        const target = card.dataset.route;
        routeCards.forEach((c) => c.classList.toggle("is-active", c === card));

        if (target === "post") {
          linePost.setStyle({ weight: 5, opacity: 0.95, dashArray: null });
          lineKanzelwand.setStyle({ weight: 3, opacity: 0.35, dashArray: "7 7" });
          map.fitBounds(linePost.getBounds(), { padding: [55, 55] });
        } else {
          lineKanzelwand.setStyle({ weight: 5, opacity: 0.95, dashArray: null });
          linePost.setStyle({ weight: 3, opacity: 0.4, dashArray: "7 7" });
          map.fitBounds(lineKanzelwand.getBounds(), { padding: [45, 45] });
        }
      });
    });
  }
});
