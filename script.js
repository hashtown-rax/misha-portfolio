/* =========================================================
   MISHA SURENDAR — PORTFOLIO
   ========================================================= */

(() => {
  "use strict";

  /* ---------- Loader ---------- */
  const skipLoader = /(?:^|[?&#])skipLoader\b/.test(location.search + location.hash);
  if (skipLoader) {
    document.documentElement.classList.add("no-loader");
  }
  window.addEventListener("load", () => {
    const loader = document.getElementById("loader");
    setTimeout(() => loader.classList.add("gone"), skipLoader ? 0 : 900);
  });

  /* ---------- Year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Custom cursor ---------- */
  const cursor = document.getElementById("cursor");
  const cursorFollow = document.getElementById("cursorFollow");
  let mx = 0, my = 0, fx = 0, fy = 0;
  const isTouch = matchMedia("(hover: none) and (pointer: coarse)").matches;

  if (!isTouch) {
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      cursor.style.left = mx + "px";
      cursor.style.top = my + "px";
    });
    const followLoop = () => {
      fx += (mx - fx) * 0.18;
      fy += (my - fy) * 0.18;
      cursorFollow.style.left = fx + "px";
      cursorFollow.style.top = fy + "px";
      requestAnimationFrame(followLoop);
    };
    followLoop();

    document.querySelectorAll("a, button, [data-zoom], .art-frame, .nav-toggle").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        cursor.classList.add("hover");
        cursorFollow.classList.add("hover");
      });
      el.addEventListener("mouseleave", () => {
        cursor.classList.remove("hover");
        cursorFollow.classList.remove("hover");
      });
    });

    document.addEventListener("mouseleave", () => {
      cursor.style.opacity = 0;
      cursorFollow.style.opacity = 0;
    });
    document.addEventListener("mouseenter", () => {
      cursor.style.opacity = 1;
      cursorFollow.style.opacity = 1;
    });
  }

  /* ---------- Nav scroll + active link ---------- */
  const nav = document.getElementById("nav");
  const navLinks = document.querySelectorAll(".nav-links a[data-nav]");
  const scrollProgress = document.getElementById("scrollProgress");

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 40);

    const doc = document.documentElement;
    const total = doc.scrollHeight - doc.clientHeight;
    scrollProgress.style.transform = `scaleX(${total ? y / total : 0})`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const sections = ["#ink", "#still-life", "#plant", "#nature", "#anatomy", "#lens", "#contact"]
    .map((id) => document.querySelector(id))
    .filter(Boolean);

  const linkBySection = new Map();
  navLinks.forEach((l) => linkBySection.set(l.getAttribute("href"), l));

  const activeObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((l) => l.classList.remove("active"));
          const link = linkBySection.get("#" + entry.target.id);
          if (link) link.classList.add("active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );
  sections.forEach((s) => activeObs.observe(s));

  /* ---------- Mobile menu ---------- */
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  navToggle.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    navToggle.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  mobileMenu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      navToggle.classList.remove("open");
      document.body.style.overflow = "";
    })
  );

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -80px 0px" }
  );
  document.querySelectorAll(".art-card").forEach((c, i) => {
    c.style.transitionDelay = `${(i % 2) * 0.1}s`;
    revealObs.observe(c);
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const lbMeta = document.getElementById("lbMeta");
  const lbIndex = document.getElementById("lbIndex");
  const lbTotal = document.getElementById("lbTotal");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  const cards = Array.from(document.querySelectorAll(".art-card[data-zoom]"));
  const items = cards.map((card) => {
    const img = card.querySelector("img");
    const h3 = card.querySelector("h3");
    const meta = card.querySelector(".meta");
    return {
      src: img.getAttribute("src"),
      alt: img.getAttribute("alt") || "",
      title: h3 ? h3.textContent.trim() : "",
      meta: meta ? meta.textContent.trim() : "",
    };
  });
  lbTotal.textContent = items.length;

  let current = 0;
  const showAt = (i) => {
    current = (i + items.length) % items.length;
    const item = items[current];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbTitle.textContent = item.title;
    lbMeta.textContent = item.meta;
    lbIndex.textContent = current + 1;
  };
  const openLb = (i) => {
    showAt(i);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  const closeLb = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };
  cards.forEach((card, i) => {
    card.querySelector(".art-frame").addEventListener("click", () => openLb(i));
  });
  lbClose.addEventListener("click", closeLb);
  lbPrev.addEventListener("click", () => showAt(current - 1));
  lbNext.addEventListener("click", () => showAt(current + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLb();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showAt(current - 1);
    if (e.key === "ArrowRight") showAt(current + 1);
  });

  /* ---------- Hero parallax ---------- */
  const heroBg = document.querySelector(".hero-bg img");
  if (heroBg) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y < window.innerHeight * 1.2) {
            heroBg.style.transform = `scale(1.06) translateY(${y * 0.12}px)`;
          }
          ticking = false;
        });
        ticking = true;
      },
      { passive: true }
    );
  }
})();
