/* =========================================================
   Washington Costa — interações da landing page
   ========================================================= */
(() => {
  "use strict";

  /* -------------------------------------------------------
     CONFIGURAÇÃO — altere apenas este bloco
     ------------------------------------------------------- */
  const CONFIG = {
    // Número no formato internacional, somente dígitos: 55 + DDD + número
    whatsapp: "5511999999999",
    messages: {
      hero: "Olá, Washington! Vi seu portfólio e gostaria de conversar sobre um projeto.",
      deck: "Olá, Washington! Gostaria de solicitar o deck de projetos selecionados.",
      media:
        "Olá, Washington! Gostaria de orçar uma produção similar ao acervo.",
      about:
        "Olá, Washington! Gostaria de consultar sua disponibilidade de agenda.",
      final:
        "Olá, Washington! Gostaria de consultar sua disponibilidade para uma demanda de foto/vídeo.",
    },
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) =>
    Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* -------------------------------------------------------
     Links de WhatsApp
     ------------------------------------------------------- */
  $$("[data-wa]").forEach((link) => {
    const key = link.dataset.wa;
    const message =
      link.dataset.waMessage || CONFIG.messages[key] || CONFIG.messages.final;
    link.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });

  /* -------------------------------------------------------
     Header com estado de rolagem
     ------------------------------------------------------- */
  const header = $(".site-header");
  let scrollTicking = false;

  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateHeader);
        scrollTicking = true;
      }
    },
    { passive: true },
  );
  updateHeader();

  /* -------------------------------------------------------
     Menu mobile (dialog nativo)
     ------------------------------------------------------- */
  const menu = $("#mobile-menu");
  const menuToggle = $(".menu-toggle");

  const openMenu = () => {
    if (typeof menu.showModal === "function") {
      if (!menu.open) menu.showModal();
    } else {
      menu.setAttribute("open", "");
    }
    document.documentElement.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Fechar menu");
  };

  const closeMenu = () => {
    if (menu.open && typeof menu.close === "function") {
      menu.close();
    } else {
      menu.removeAttribute("open");
      document.documentElement.classList.remove("menu-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu");
    }
  };

  if (menu && menuToggle) {
    menuToggle.addEventListener("click", () => {
      if (menu.open) closeMenu();
      else openMenu();
    });

    $$("[data-close-menu]", menu).forEach((el) => {
      el.addEventListener("click", closeMenu);
    });

    menu.addEventListener("click", (event) => {
      if (event.target === menu) closeMenu();
    });

    menu.addEventListener("close", () => {
      document.documentElement.classList.remove("menu-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu");
      menuToggle.focus();
    });

    const desktop = window.matchMedia("(min-width: 901px)");
    const handleDesktop = (event) => {
      if (event.matches && menu.open) closeMenu();
    };
    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", handleDesktop);
    } else if (typeof desktop.addListener === "function") {
      desktop.addListener(handleDesktop);
    }
  }

  /* -------------------------------------------------------
     Scroll spy
     ------------------------------------------------------- */
  const navLinks = $$(".site-nav a[data-nav]");
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle(
          "is-active",
          link.getAttribute("href") === `#${id}`,
        );
      });
    };

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 },
    );

    sections.forEach((section) => spy.observe(section));
  }

  /* -------------------------------------------------------
     Revelação suave ao entrar na viewport
     ------------------------------------------------------- */
  const revealItems = $$(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Pequeno escalonamento nos grids
  $$(".diff-grid, .services-grid").forEach((group) => {
    Array.from(group.children).forEach((child, index) => {
      child.style.setProperty("--d", `${index * 70}ms`);
    });
  });

  /* -------------------------------------------------------
     FAQ (accordion acessível)
     ------------------------------------------------------- */
  const faqItems = $$(".faq-item");

  faqItems.forEach((item) => {
    const button = $(".faq-question", item);
    if (!button) return;

    button.addEventListener("click", () => {
      const isOpen = button.getAttribute("aria-expanded") === "true";

      faqItems.forEach((other) => {
        other.classList.remove("is-open");
        const otherButton = $(".faq-question", other);
        if (otherButton) otherButton.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("is-open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* -------------------------------------------------------
     Filtros do acervo
     ------------------------------------------------------- */
  const filterButtons = $$(".filter-btn");
  const mediaCards = $$(".media-card");
  const mediaCount = $("#media-count");
  let activeFilter = "todos";

  const applyFilter = (filter) => {
    activeFilter = filter;
    let visible = 0;

    filterButtons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.filter === filter),
      );
    });

    mediaCards.forEach((card) => {
      const tags = (card.dataset.tags || "").split(/\s+/);
      const show = filter === "todos" || tags.includes(filter);
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (mediaCount) mediaCount.textContent = String(visible);
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () =>
      applyFilter(button.dataset.filter || "todos"),
    );
  });
  applyFilter(activeFilter);

  /* -------------------------------------------------------
     Lightbox do acervo
     ------------------------------------------------------- */
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightbox-img");
  const lightboxTitle = $("#lightbox-title");
  const lightboxExif = $("#lightbox-exif");
  const lightboxCounter = $("#lightbox-counter");
  const lightboxPrev = $("#lightbox-prev");
  const lightboxNext = $("#lightbox-next");
  const lightboxClose = $("[data-lb-close]");
  let currentIndex = 0;

  const visibleCards = () => mediaCards.filter((card) => !card.hidden);

  const renderLightbox = () => {
    const list = visibleCards();
    const card = list[currentIndex];
    if (!card) return;

    const image = $("img", card);
    lightboxImage.src = card.dataset.full || "";
    lightboxImage.alt = image ? image.alt : "";
    lightboxTitle.textContent = card.dataset.title || "";
    lightboxExif.textContent = card.dataset.exif || "";
    lightboxCounter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;

    lightboxPrev.disabled = currentIndex === 0;
    lightboxNext.disabled = currentIndex === list.length - 1;

    // Pré-carrega vizinhos
    [currentIndex - 1, currentIndex + 1].forEach((index) => {
      const neighbor = list[index];
      if (neighbor && neighbor.dataset.full) {
        const preload = new Image();
        preload.src = neighbor.dataset.full;
      }
    });
  };

  const openLightbox = (card) => {
    const list = visibleCards();
    const index = list.indexOf(card);
    if (index < 0) return;

    currentIndex = index;
    renderLightbox();

    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }

    document.documentElement.classList.add("lightbox-open");
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (typeof lightbox.close === "function") {
      lightbox.close();
    } else {
      lightbox.removeAttribute("open");
      document.documentElement.classList.remove("lightbox-open");
    }
  };

  const goTo = (direction) => {
    const list = visibleCards();
    const next = currentIndex + direction;
    if (next < 0 || next >= list.length) return;
    currentIndex = next;
    renderLightbox();
  };

  mediaCards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
  });

  if (lightbox) {
    lightboxPrev.addEventListener("click", () => goTo(-1));
    lightboxNext.addEventListener("click", () => goTo(1));
    lightboxClose.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(1);
      }
    });

    lightbox.addEventListener("close", () => {
      document.documentElement.classList.remove("lightbox-open");
      lightboxImage.removeAttribute("src");
    });

    // Swipe no mobile
    let touchStartX = 0;
    let touchStartY = 0;

    lightbox.addEventListener(
      "touchstart",
      (event) => {
        if (event.target.closest("button")) return;
        const touch = event.changedTouches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
      },
      { passive: true },
    );

    lightbox.addEventListener(
      "touchend",
      (event) => {
        if (event.target.closest("button")) return;
        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - touchStartX;
        const deltaY = touch.clientY - touchStartY;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
          goTo(deltaX > 0 ? -1 : 1);
        }
      },
      { passive: true },
    );
  }

  /* -------------------------------------------------------
     Showreel
     ------------------------------------------------------- */
  const video = $(".showreel__video");
  const videoToggle = $(".showreel__toggle");

  if (video && videoToggle) {
    let userPaused = false;

    const updateVideoUI = () => {
      const paused = video.paused;
      videoToggle.classList.toggle("is-paused", paused);
      videoToggle.setAttribute(
        "aria-label",
        paused ? "Reproduzir showreel" : "Pausar showreel",
      );
    };

    const ensureLoaded = () => {
      if (!video.dataset.loaded) {
        video.dataset.loaded = "true";
        video.load();
      }
    };

    const tryPlay = () => {
      const promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => updateVideoUI());
      }
    };

    video.addEventListener("play", updateVideoUI);
    video.addEventListener("pause", updateVideoUI);
    updateVideoUI();

    videoToggle.addEventListener("click", () => {
      ensureLoaded();
      if (video.paused) {
        userPaused = false;
        tryPlay();
      } else {
        userPaused = true;
        video.pause();
      }
    });

    if (!reduceMotion) {
      const startVideo = () => {
        ensureLoaded();
        tryPlay();
      };

      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(startVideo, { timeout: 2500 });
      } else {
        window.setTimeout(startVideo, 1200);
      }

      if ("IntersectionObserver" in window) {
        const videoObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                if (!userPaused && video.dataset.loaded) tryPlay();
              } else if (!video.paused) {
                video.pause();
              }
            });
          },
          { threshold: 0.15 },
        );
        videoObserver.observe(video);
      }
    }
  }

  /* -------------------------------------------------------
     Ano no rodapé
     ------------------------------------------------------- */
  $$("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
