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

  const shots = [
    ["historia-tumma", "Liikkeen pikahistoria", "Quick exercise history", "dark"],
    ["kehitys", "Kehityskäyrä", "Progress chart", "light"],
    ["viikko-tumma", "Viikon ohjelma", "Weekly plan", "dark"],
    ["ohje-vaalea", "Takakyykky", "Back squat", "light"],
    ["yleisnakyma", "Treenin yleisnäkymä", "Workout overview", "light"],
    ["historia-vaalea", "Liikkeen pikahistoria", "Quick exercise history", "light"],
    ["ohje-tumma", "Takakyykky", "Back squat", "dark"],
    ["viikko-vaalea", "Viikon ohjelma", "Weekly plan", "light"],
    ["etusivu-tumma", "Etusivu mieshahmolla", "Home with male character", "dark"],
    ["etusivu-nainen-tumma", "Etusivu naishahmolla", "Home with female character", "dark"],
    ["etusivu-vaalea", "Etusivu mieshahmolla", "Home with male character", "light"],
    ["etusivu-nainen-vaalea", "Etusivu naishahmolla", "Home with female character", "light"],
    ["tekoaly-ohjelma-tumma", "Uusi ohjelma", "New program", "dark"],
    ["tekoaly-tumma", "Analysoi", "Analyze", "dark"],
    ["tekoaly-ohjelma-vaalea", "Uusi ohjelma", "New program", "light"],
    ["tekoaly-vaalea", "Analysoi", "Analyze", "light"]
  ].map(([name, fi, en, theme]) => ({
    src: "kuvat/" + name + ".webp", preview: "kuvat/pienet/" + name + ".webp",
    title: label(fi, en), theme, ai: name.startsWith("tekoaly"),
    tag: theme === "light" ? label("Vaalea", "Light") : label("Tumma", "Dark")
  }));

  const themeName = tag => tag.toLowerCase() + label(" teema", " theme");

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
  function preview(img, view, theme) {
    const suffix = theme === "light" ? "vaalea" : "tumma";
    const shot = shots.find(item => item.src === "kuvat/" + view + "-" + suffix + ".webp");
    img.src = shot.preview;
    img.alt = shot.title + ", " + themeName(shot.tag);
    img.width = view === "historia" ? 840 : 1080;
    img.parentElement.setAttribute("aria-label", label("Suurenna kuva – ", "Enlarge image – ") + img.alt);
  }
  const tabs = all(".stage-tab");
  function showView(tab) {
    select(tabs, tab);
    const theme = document.documentElement.dataset.theme;
    const second = one("#secondPhoneImg");
    second.parentElement.hidden = tab.dataset.view !== "etusivu";
    preview(one("#heroPhoneImg"), tab.dataset.view, theme);
    if (!second.parentElement.hidden) preview(second, "etusivu-nainen", theme);
  }
  tabs.forEach(tab => tab.addEventListener("click", () => showView(tab)));
  showView(one(".stage-tab.is-active"));

  const aiViews = all("[data-ai-view]");
  const aiThemes = all("[data-ai-theme]");
  function showAI(theme, view = one("[data-ai-view].is-active").dataset.aiView) {
    one("#analysisSteps").hidden = view !== "tekoaly";
    one("#programSteps").hidden = view !== "tekoaly-ohjelma";
    select(aiViews, aiViews.find(btn => btn.dataset.aiView === view));
    select(aiThemes, aiThemes.find(btn => btn.dataset.aiTheme === theme));
    preview(one("#aiPhoneImg"), view, theme);
  }
  aiViews.forEach(btn => btn.addEventListener("click", () =>
    showAI(one("[data-ai-theme].is-active").dataset.aiTheme, btn.dataset.aiView)));
  aiThemes.forEach(btn => btn.addEventListener("click", () => showAI(btn.dataset.aiTheme)));
  showAI("dark");
  themeToggle.addEventListener("click", () => {
    const light = document.documentElement.dataset.theme === "dark";
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(light));
    one(".theme-label").textContent = light ? label("Tumma", "Dark") : label("Vaalea", "Light");
    one('meta[name="theme-color"]').content = light ? "#e4ece1" : "#051d15";
    showView(one(".stage-tab.is-active"));
    showAI(theme);
  });

  const dialog = one("#lightbox");
  let slides = shots;
  let index = 0;
  function showSlide(i, items = slides) {
    slides = items;
    index = (i + slides.length) % slides.length;
    const shot = slides[index];
    one("#lightboxImg").src = shot.src;
    one("#lightboxImg").alt = shot.title;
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
    if (e.key === "ArrowRight") showSlide(index + 1);
    if (e.key === "ArrowLeft") showSlide(index - 1);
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
  const steps = all(".journey a");
  const examples = steps.map(link => shots.find(shot => shot.src === link.getAttribute("href")));
  steps.forEach((link, i) => link.addEventListener("click", event => {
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
      card.setAttribute("aria-label", label("Suurenna ", "Enlarge ") + shot.title + ", " + themeName(shot.tag));
      const img = document.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      img.src = shot.preview;
      const title = document.createElement("span");
      title.className = "shot-title";
      title.textContent = shot.title;
      card.append(img, title);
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
