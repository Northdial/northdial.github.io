(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const english = document.documentElement.lang === "en";
  const label = (fi, en) => english ? en : fi;
  const example = one(".ai-example");
  const answer = document.getElementById(example.hash.slice(1));
  function showExample() {
    answer.open = true;
  }
  example.addEventListener("click", showExample);
  function openLinkedAnswer() {
    if (location.hash === example.hash) showExample();
  }
  window.addEventListener("hashchange", openLinkedAnswer);
  openLinkedAnswer();

  const themeTag = theme => {
    if (theme === "reeni-dark") return "Reeni Dark";
    return theme === "light" ? label("Vaalea", "Light") : label("Tumma", "Dark");
  };
  const themeDescription = theme => {
    if (theme === "reeni-dark") return label("Reeni Dark -teema", "Reeni Dark theme");
    return theme === "light" ? label("vaalea teema", "light theme") : label("tumma teema", "dark theme");
  };

  const shots = [
    ["reeni-dark-sarjakirjaus", "Sarjakirjaus", "Set logging", "reeni-dark", false],
    ["reeni-dark-liikeohje", "Liikeohje", "Exercise guide", "reeni-dark", false],
    ["reeni-dark-harjoitusvolyymi", "Harjoitusvolyymi", "Training volume", "reeni-dark", false],
    ["reeni-dark-viikkoyhteenveto", "Viikkoyhteenveto", "Weekly summary", "reeni-dark", false],
    ["reeni-dark-kalenteri", "Harjoituskalenteri", "Workout calendar", "reeni-dark", false],
    ["reeni-dark-tekoalyvalmennus", "Tekoälyvalmennus", "AI coaching", "reeni-dark", true],
    ["reeni-dark-painonkehitys", "Painonkehitys", "Weight progress", "reeni-dark", false],
    ["reeni-dark-etusivu", "Etusivu", "Home screen", "reeni-dark", false],
    ["historia-tumma", "Liikkeen pikahistoria", "Quick exercise history", "dark", false],
    ["kehitys", "Kehityskäyrä", "Progress chart", "light", false],
    ["viikko-tumma", "Viikon ohjelma", "Weekly plan", "dark", false],
    ["ohje-vaalea", "Takakyykky", "Back squat", "light", false],
    ["yleisnakyma", "Treenin yleisnäkymä", "Workout overview", "light", false],
    ["historia-vaalea", "Liikkeen pikahistoria", "Quick exercise history", "light", false],
    ["ohje-tumma", "Takakyykky", "Back squat", "dark", false],
    ["viikko-vaalea", "Viikon ohjelma", "Weekly plan", "light", false],
    ["etusivu-tumma", "Etusivu mieshahmolla", "Home with male character", "dark", false],
    ["etusivu-nainen-tumma", "Etusivu naishahmolla", "Home with female character", "dark", false],
    ["etusivu-vaalea", "Etusivu mieshahmolla", "Home with male character", "light", false],
    ["etusivu-nainen-vaalea", "Etusivu naishahmolla", "Home with female character", "light", false],
    ["tekoaly-ohjelma-tumma", "Uusi ohjelma", "New program", "dark", true],
    ["tekoaly-tumma", "Analysoi", "Analyze", "dark", true],
    ["tekoaly-ohjelma-vaalea", "Uusi ohjelma", "New program", "light", true],
    ["tekoaly-vaalea", "Analysoi", "Analyze", "light", true]
  ].map(([name, fi, en, theme, ai]) => ({
    name,
    src: "kuvat/" + name + ".webp",
    preview: "kuvat/pienet/" + name + ".webp",
    title: label(fi, en),
    theme,
    ai,
    narrow: name.startsWith("historia-"),
    tag: themeTag(theme)
  }));
  const shotByName = new Map(shots.map(shot => [shot.name, shot]));

  const menu = one(".menu-button");
  const links = one("#navLinks");
  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    links.classList.toggle("open", open);
  }
  menu.addEventListener("click", () => {
    toggleMenu(!links.classList.contains("open"));
    if (links.classList.contains("open")) links.querySelector("a").focus();
  });
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!links.contains(event.target) && event.target !== menu) toggleMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && links.classList.contains("open")) {
      toggleMenu(false);
      menu.focus();
    }
  });

  function select(buttons, selected) {
    buttons.forEach(button => {
      button.classList.toggle("is-active", button === selected);
      button.setAttribute("aria-pressed", String(button === selected));
    });
  }

  const themeToggle = one("#themeToggle");
  function applyShot(img, shot) {
    img.src = shot.preview;
    img.alt = shot.title + ", " + themeDescription(shot.theme);
    img.width = shot.narrow ? 840 : 1080;
    img.height = 2400;
    img.parentElement.setAttribute("aria-label", label("Suurenna kuva – ", "Enlarge image – ") + img.alt);
  }
  const stageViews = {
    etusivu: {
      dark: ["reeni-dark-etusivu", "reeni-dark-sarjakirjaus"],
      light: ["etusivu-vaalea", "etusivu-nainen-vaalea"]
    },
    kehitys: {
      dark: ["reeni-dark-harjoitusvolyymi"],
      light: ["kehitys"]
    },
    viikko: {
      dark: ["reeni-dark-viikkoyhteenveto"],
      light: ["viikko-vaalea"]
    },
    ohje: {
      dark: ["reeni-dark-liikeohje"],
      light: ["ohje-vaalea"]
    }
  };
  const tabs = all(".stage-tab");
  function showView(tab) {
    select(tabs, tab);
    const theme = document.documentElement.dataset.theme;
    const names = stageViews[tab.dataset.view][theme === "light" ? "light" : "dark"];
    const second = one("#secondPhoneImg");
    applyShot(one("#heroPhoneImg"), shotByName.get(names[0]));
    second.parentElement.hidden = names.length < 2;
    if (names.length >= 2) applyShot(second, shotByName.get(names[1]));
  }
  tabs.forEach(tab => tab.addEventListener("click", () => showView(tab)));
  showView(one(".stage-tab.is-active"));

  const aiViews = all("[data-ai-view]");
  const aiThemes = all("[data-ai-theme]");
  const aiMap = {
    tekoaly: {
      "reeni-dark": "reeni-dark-tekoalyvalmennus",
      dark: "tekoaly-tumma",
      light: "tekoaly-vaalea"
    },
    "tekoaly-ohjelma": {
      dark: "tekoaly-ohjelma-tumma",
      light: "tekoaly-ohjelma-vaalea"
    }
  };
  function showAI(theme, view = one("[data-ai-view].is-active").dataset.aiView) {
    let resolvedView = view;
    let resolvedTheme = theme;
    if (!aiMap[resolvedView][resolvedTheme]) {
      resolvedTheme = "dark";
    }
    one("#analysisSteps").hidden = resolvedView !== "tekoaly";
    one("#programSteps").hidden = resolvedView !== "tekoaly-ohjelma";
    select(aiViews, aiViews.find(btn => btn.dataset.aiView === resolvedView));
    select(aiThemes, aiThemes.find(btn => btn.dataset.aiTheme === resolvedTheme));
    applyShot(one("#aiPhoneImg"), shotByName.get(aiMap[resolvedView][resolvedTheme]));
  }
  aiViews.forEach(btn => btn.addEventListener("click", () =>
    showAI(one("[data-ai-theme].is-active").dataset.aiTheme, btn.dataset.aiView)));
  aiThemes.forEach(btn => btn.addEventListener("click", () => {
    const requestedTheme = btn.dataset.aiTheme;
    const currentView = one("[data-ai-view].is-active").dataset.aiView;
    const targetView = requestedTheme === "reeni-dark" ? "tekoaly" : currentView;
    showAI(requestedTheme, targetView);
  }));
  showAI("reeni-dark", "tekoaly");
  themeToggle.addEventListener("click", () => {
    const light = document.documentElement.dataset.theme === "dark";
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(light));
    const nextLabel = light ? label("Tumma", "Dark") : label("Vaalea", "Light");
    one(".theme-label").textContent = nextLabel;
    themeToggle.setAttribute("aria-label", nextLabel + label(" teema", " theme"));
    one('meta[name="theme-color"]').content = light ? "#e4ece1" : "#0b1210";
    showView(one(".stage-tab.is-active"));
    const activeAiView = one("[data-ai-view].is-active").dataset.aiView;
    showAI(light ? "light" : (activeAiView === "tekoaly" ? "reeni-dark" : "dark"), activeAiView);
  });

  const dialog = one("#lightbox");
  let slides = shots;
  let index = 0;
  function showSlide(i, items = slides) {
    slides = items;
    index = (i + slides.length) % slides.length;
    const shot = slides[index];
    one("#lightboxImg").src = shot.src;
    one("#lightboxImg").alt = shot.title + ", " + themeDescription(shot.theme);
    one("#lightboxCaption").textContent = shot.title + " · " + shot.tag + " · " + (index + 1) + "/" + slides.length;
    if (!dialog.open) dialog.showModal();
  }
  one("#lightboxPrev").onclick = () => showSlide(index - 1);
  one("#lightboxNext").onclick = () => showSlide(index + 1);
  one("#lightboxClose").onclick = () => dialog.close();
  dialog.addEventListener("click", e => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      showSlide(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      showSlide(index - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      showSlide(0);
    } else if (e.key === "End") {
      e.preventDefault();
      showSlide(slides.length - 1);
    }
  });
  // Keep vertical scrolling and pinch zoom native. Ignore multi-touch and short drags.
  const stage = one(".lightbox-stage");
  let startTouch = null;
  stage.addEventListener("touchstart", event => {
    startTouch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener("touchcancel", () => { startTouch = null; });
  stage.addEventListener("touchend", event => {
    const start = startTouch;
    startTouch = null;
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      showSlide(index + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });
  all(".phone-frame, .ai-phone-wrap").forEach(button => {
    button.addEventListener("click", () => {
      const src = button.querySelector("img").getAttribute("src");
      const group = button.classList.contains("ai-phone-wrap")
        ? shots.filter(shot => shot.ai)
        : shots.filter(shot => !shot.ai);
      showSlide(group.findIndex(shot => shot.preview === src), group);
    });
  });
  const featureLinks = all('.journey a, .extras a[href^="kuvat/"]');
  const examples = featureLinks.map(link => shots.find(shot => shot.src === link.getAttribute("href")));
  featureLinks.forEach((link, i) => link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    showSlide(i, examples);
  }));

  const filters = all(".filter-btn");
  const more = one(".more");
  const gallery = one("#galleryGrid");
  function renderGallery(filter, expanded = false) {
    select(filters, filter);
    const mode = filter.dataset.filter;
    const items = shots.filter(shot => mode === "all" || mode === shot.theme || (mode === "ai" && shot.ai));
    gallery.replaceChildren();
    const visible = expanded ? items : items.slice(0, 4);
    visible.forEach((shot, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "shot-card";
      card.setAttribute("aria-label", label("Suurenna ", "Enlarge ") + shot.title + ", " + themeDescription(shot.theme));
      const img = document.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 540;
      img.height = shot.narrow ? 1543 : 1200;
      img.src = shot.preview;
      const title = document.createElement("span");
      title.className = "shot-title";
      title.textContent = shot.title;
      const meta = document.createElement("span");
      meta.className = "shot-meta";
      meta.textContent = shot.tag;
      card.append(img, title, meta);
      card.onclick = () => showSlide(i, items);
      gallery.append(card);
    });
    more.hidden = items.length <= 4;
    more.setAttribute("aria-expanded", String(expanded));
    more.textContent = expanded
      ? label("Näytä vähemmän", "Show fewer")
      : label("Näytä kaikki kuvat", "Show all screenshots") + " (" + items.length + ")";
  }
  filters.forEach(btn => btn.onclick = () => renderGallery(btn));
  more.onclick = () => {
    const expand = more.getAttribute("aria-expanded") !== "true";
    renderGallery(one(".filter-btn.is-active"), expand);
    gallery.children[expand ? 4 : 0].focus();
  };
  renderGallery(filters[0]);

  const copy = one("#copyEmailBtn");
  copy.onclick = async () => {
    const status = copy.querySelector("span");
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      status.textContent = label("Osoite kopioitu", "Address copied");
    } catch {
      status.textContent = copy.dataset.email;
    }
    setTimeout(() => { status.textContent = label("Kopioi osoite", "Copy address"); }, 3200);
  };
})();
