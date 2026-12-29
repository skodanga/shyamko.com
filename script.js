(() => {
  const header = document.getElementById("site-header");
  const bgVoyager = document.getElementById("bg-voyager");
  const heroStage = document.getElementById("about");
  const experienceSection = document.getElementById("experience");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const silhouetteAnchor = document.querySelector(".silhouette-anchor");
  const silhouetteBtn = document.getElementById("silhouette-btn");
  const speechBubble = document.getElementById("speech-bubble");
  const scrollCue = document.getElementById("scroll-cue");
  const navAbout = document.getElementById("nav-about");
  const navExperience = document.getElementById("nav-experience");
  const mobileNavAbout = document.getElementById("mobile-nav-about");

  // Brand name pieces: S [hyam] [ ] K [odangattil]
  const tailHyam = document.getElementById("tail-hyam");
  const tailOdangattil = document.getElementById("tail-odangattil");
  const brandSpace = document.getElementById("brand-space");
  const hyamText = tailHyam ? tailHyam.querySelector(".brand-tail-text") : null;
  const odangattilText = tailOdangattil ? tailOdangattil.querySelector(".brand-tail-text") : null;

  let hyamWidth = 0;
  let odangattilWidth = 0;
  let spaceWidth = 0;
  let manualBubbleOpen = false;

  const measureBrand = () => {
    if (!tailHyam || !tailOdangattil || !brandSpace) return;
    tailHyam.style.width = "auto";
    tailOdangattil.style.width = "auto";
    brandSpace.style.width = "auto";
    hyamWidth = hyamText.getBoundingClientRect().width;
    odangattilWidth = odangattilText.getBoundingClientRect().width;
    spaceWidth = brandSpace.getBoundingClientRect().width;
    applyBrandProgress(getBrandProgress(window.scrollY));
  };

  const getBrandProgress = (scrollY) => {
    const start = 16;
    const end = 220;
    const raw = Math.min(1, Math.max(0, (scrollY - start) / (end - start)));
    // Smooth ease-out cubic
    return 1 - Math.pow(1 - raw, 3);
  };

  const applyBrandProgress = (p) => {
    if (!tailHyam || !tailOdangattil || !brandSpace) return;
    const remain = 1 - p;
    tailHyam.style.width = `${(hyamWidth * remain).toFixed(2)}px`;
    tailOdangattil.style.width = `${(odangattilWidth * remain).toFixed(2)}px`;
    // Keep a subtle gap between S and K when collapsed
    const targetSpace = Math.max(spaceWidth * 0.45, 2.5);
    brandSpace.style.width = `${(spaceWidth + (targetSpace - spaceWidth) * p).toFixed(2)}px`;

    const liftY = -(p * 44);
    const fadeOpacity = Math.max(0, 1 - p * 1.45);
    hyamText.style.transform = `translateY(${liftY.toFixed(1)}px)`;
    hyamText.style.opacity = fadeOpacity.toFixed(3);
    odangattilText.style.transform = `translateY(${liftY.toFixed(1)}px)`;
    odangattilText.style.opacity = fadeOpacity.toFixed(3);
  };

  const setBubbleVisible = (visible) => {
    if (!silhouetteAnchor || !silhouetteBtn || !speechBubble) return;
    silhouetteAnchor.classList.toggle("is-open", visible);
    silhouetteBtn.setAttribute("aria-expanded", String(visible));
    speechBubble.setAttribute("aria-hidden", String(!visible));
  };

  const handleScroll = () => {
    const scrollY = window.scrollY;
    header.classList.toggle("scrolled", scrollY > 40);

    // 1. Scroll-driven S + K brand slide
    applyBrandProgress(getBrandProgress(scrollY));

    // 2. Speech bubble pops up while scrolling through the hero stage
    const stageHeight = heroStage ? heroStage.offsetHeight : window.innerHeight * 1.55;
    const inBubbleScrollZone = scrollY >= 60 && scrollY < stageHeight - window.innerHeight * 0.35;
    const showBubble = inBubbleScrollZone || (manualBubbleOpen && scrollY < stageHeight - window.innerHeight * 0.35);
    setBubbleVisible(showBubble);

    if (scrollCue) {
      scrollCue.classList.toggle("is-hidden", scrollY > 45 || manualBubbleOpen);
    }

    // 3. Cross-fade waterfall -> Sun Voyager as Experience enters
    if (experienceSection && bgVoyager) {
      const start = experienceSection.offsetTop - window.innerHeight * 0.55;
      const end = start + window.innerHeight * 0.75;
      const progress = Math.min(1, Math.max(0, (scrollY - start) / (end - start)));
      bgVoyager.style.opacity = progress.toFixed(3);
    }

    // 4. Active nav link highlight
    if (navAbout && navExperience && experienceSection) {
      const expTop = experienceSection.offsetTop - 160;
      const onExperience = scrollY >= expTop;
      navExperience.classList.toggle("active", onExperience);
      navAbout.classList.toggle("active", !onExperience && showBubble);
    }
  };

  // Click "About" in desktop or mobile nav -> open speech bubble over waterfall
  const triggerAboutBubble = (event) => {
    event.preventDefault();
    const targetScroll = 140;
    const stageHeight = heroStage ? heroStage.offsetHeight : window.innerHeight * 1.55;

    if (window.scrollY > stageHeight - window.innerHeight * 0.5) {
      // Currently scrolled down in Experience: glide back up to the waterfall bubble zone
      manualBubbleOpen = true;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    } else if (window.scrollY < 60) {
      // At the very top: toggle bubble cleanly right in place
      manualBubbleOpen = !manualBubbleOpen;
      handleScroll();
    } else {
      // Already in the bubble scroll zone: keep it open
      manualBubbleOpen = true;
      handleScroll();
    }
  };

  if (navAbout) {
    navAbout.addEventListener("click", triggerAboutBubble);
  }
  if (mobileNavAbout) {
    mobileNavAbout.addEventListener("click", triggerAboutBubble);
  }

  // Click silhouette hotspot to toggle bubble
  if (silhouetteBtn) {
    silhouetteBtn.addEventListener("click", () => {
      const currentlyOpen = silhouetteAnchor.classList.contains("is-open");
      if (currentlyOpen && window.scrollY >= 60) {
        manualBubbleOpen = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        manualBubbleOpen = !manualBubbleOpen;
        handleScroll();
      }
    });
  }

  // Clicking outside closes manually opened bubble at top
  document.addEventListener("click", (event) => {
    if (
      manualBubbleOpen &&
      window.scrollY < 60 &&
      !silhouetteAnchor.contains(event.target) &&
      (!navAbout || !navAbout.contains(event.target)) &&
      (!mobileNavAbout || !mobileNavAbout.contains(event.target))
    ) {
      manualBubbleOpen = false;
      handleScroll();
    }
  });

  // Mobile navigation drawer
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // Scroll reveal animations for Experience cards
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", measureBrand);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureBrand();
      handleScroll();
    });
  }
  measureBrand();
  handleScroll();
})();
