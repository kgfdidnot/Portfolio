/* Muhammad Haris — portfolio front-end (plain JavaScript, no dependencies) */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const state = {
    projectCount: null,
    name: "Muhammad Haris",
    email: "mharis.rmp@gmail.com",
    busyChat: false,
    submittingContact: false
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const cfg = window.PORTFOLIO_CONFIG || {};
  const baseUrl = String(cfg.supabaseUrl || "").replace(/\/$/, "");
  const anonKey = String(cfg.supabaseAnonKey || "");

  const ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  const FALLBACK = {
    profile: {
      name: "Muhammad Haris",
      role: "Vibe engineering with AI",
      headline_bold: "Building",
      headline: "with AI, learning every day",
      about:
        "I am a 2nd year I.C.S student at Students Inn College, Faisalabad. I build projects with AI and I am currently a beginner, learning as I go.",
      skills: "Vibe engineering with AI, Prompting, Building web apps",
      photo_url: "",
      email: "mharis.rmp@gmail.com",
      linkedin: "https://www.linkedin.com/in/muhammad-h-9b989b454/",
      github: "https://github.com/kgfdidnot",
      location: "Faisalabad"
    },
    items: [
      {
        type: "project",
        title: "ORISIS Kanban",
        description: "A team board with sticky notes and swimlanes.",
        link: "https://vibe-engineering-with-ai-kanban-pro-three.vercel.app/",
        image_url: ""
      },
      {
        type: "project",
        title: "StudyMate AI",
        description: "Subjects, tasks, notes and an AI tutor for students.",
        link: "https://study-mate-eta-lac.vercel.app/",
        image_url: ""
      },
      {
        type: "project",
        title: "Little World Explorers",
        description: "A small puzzle game.",
        link: "https://gaming-app-jade.vercel.app/",
        image_url: ""
      },
      {
        type: "experience",
        title: "Beginner, currently learning",
        description: "I.C.S 2nd year, Students Inn College, Faisalabad.",
        image_url: ""
      }
    ]
  };

  /* ------------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------------ */

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function clean(value, max = 2000) {
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  }

  function safeUrl(value) {
    const text = String(value || "").trim();
    if (!text) return "";
    try {
      const url = new URL(text);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function validEmail(value) {
    const text = String(value || "").trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text) && text.length <= 120 ? text : "";
  }

  function pad2(number) {
    return String(number).padStart(2, "0");
  }

  function initials(title) {
    const words = String(title || "Project").trim().split(/\s+/).filter(Boolean);
    const letters = words.slice(0, 2).map((word) => word[0]).join("").toUpperCase();
    return letters || "MH";
  }

  function configured() {
    return /^https?:\/\//i.test(baseUrl) && anonKey.length > 20;
  }

  /* ------------------------------------------------------------------------
     Profile
     ------------------------------------------------------------------------ */

  function renderHeroName(name) {
    const words = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 4);
    const title = $("#name");
    if (!title || !words.length) return;

    title.replaceChildren();
    const rows =
      words.length === 1
        ? [[words[0], true]]
        : [
            [words.slice(0, -1).join(" "), false],
            [words[words.length - 1], true]
          ];

    rows.forEach(([text, accent], index) => {
      const line = el("span", "line");
      line.append(el("span", "word" + (accent ? " accent" : ""), text));
      if (accent && index === rows.length - 1) {
        const star = el("span", "title-star", "✦");
        star.setAttribute("aria-hidden", "true");
        line.append(star);
      }
      title.append(line);
    });
  }

  function setExternalLink(node, href) {
    if (!node) return;
    node.href = href;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
  }

  function applyProfile(rawProfile) {
    const d = { ...FALLBACK.profile, ...(rawProfile || {}) };
    const fallback = FALLBACK.profile;

    const name = clean(d.name, 80) || fallback.name;
    if (name !== state.name) {
      state.name = name;
      renderHeroName(name);
      const logo = $("#logo");
      if (logo) logo.textContent = name;
      document.title = name + " | Portfolio";
    }

    const role = clean(d.role, 120) || fallback.role;
    const headlineBold = clean(d.headline_bold, 80);
    const headlineRest = clean(d.headline, 160);
    const about = clean(d.about, 2000) || fallback.about;
    const location = clean(d.location, 80) || "Faisalabad";
    const email = validEmail(d.email) || fallback.email;
    const linkedin = safeUrl(d.linkedin) || fallback.linkedin;
    const github = safeUrl(d.github) || fallback.github;
    state.email = email;

    const setText = (selector, value) => {
      const node = $(selector);
      if (node) node.textContent = value;
    };

    setText("#role", role);
    setText("#fact-role", role);
    setText("#float-role", role);
    setText("#fact-location", location);
    setText("#stat-location", location);
    setText("#h1", headlineBold);
    setText("#h2", headlineRest);
    setText("#about_text", about);

    const lead = $(".lead");
    if (lead) {
      lead.hidden = !headlineBold && !headlineRest;
      const strong = $("#h1");
      if (strong) strong.hidden = !headlineBold;
    }

    const emailLink = $("#contact-email");
    if (emailLink) {
      emailLink.href = "mailto:" + email;
      const label = emailLink.querySelector("strong");
      if (label) label.textContent = email;
    }
    const mobileEmail = $("#mobile-email");
    if (mobileEmail) {
      mobileEmail.href = "mailto:" + email;
      mobileEmail.textContent = email;
    }
    setExternalLink($("#contact-linkedin"), linkedin);
    setExternalLink($("#contact-github"), github);
    setExternalLink($("#mobile-linkedin"), linkedin);
    setExternalLink($("#mobile-github"), github);
    setExternalLink($("#footer-linkedin"), linkedin);
    setExternalLink($("#footer-github"), github);

    const skills = String(d.skills || fallback.skills)
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean)
      .slice(0, 14);
    const skillsBox = $("#skills");
    if (skillsBox) {
      skillsBox.replaceChildren();
      skills.forEach((skill, index) => {
        const chip = el("span", "chip", clean(skill, 80));
        chip.style.transitionDelay = Math.min(index * 45, 360) + "ms";
        skillsBox.append(chip);
      });
    }

    const photo = $("#photo");
    if (photo) {
      const desired = safeUrl(d.photo_url) || "photo.jpg";
      if (photo.getAttribute("src") !== desired) photo.src = desired;
      photo.alt = name;
      photo.onerror = () => {
        if (photo.getAttribute("src") !== "photo.jpg") {
          photo.onerror = null;
          photo.src = "photo.jpg";
        }
      };
    }
  }

  /* ------------------------------------------------------------------------
     Project art (static CSS mockups — no external images required)
     ------------------------------------------------------------------------ */

  const ART = {
    kanban: `
      <div class="mock kb">
        <div class="mock-bar"><span class="dots"><i></i><i></i><i></i></span></div>
        <div class="kb-body">
          <div class="kb-col">
            <div class="kb-head"><i></i><b></b></div>
            <div class="kb-note"><i></i><i></i><i></i></div>
            <div class="kb-note n2"><i></i><i></i></div>
            <div class="kb-note"><i></i><i></i><i></i></div>
          </div>
          <div class="kb-col">
            <div class="kb-head"><i></i><b></b></div>
            <div class="kb-note hot"><i></i><i></i><i></i></div>
            <div class="kb-note"><i></i><i></i></div>
          </div>
          <div class="kb-col">
            <div class="kb-head"><i></i><b></b></div>
            <div class="kb-note n2"><i></i><i></i><i></i></div>
            <div class="kb-note ghost"><i></i><i></i></div>
          </div>
        </div>
      </div>`,
    study: `
      <div class="mock sm">
        <div class="mock-bar"><span class="dots"><i></i><i></i><i></i></span></div>
        <div class="sm-body">
          <div class="sm-side"><i class="on"></i><i></i><i></i><i></i><i></i></div>
          <div class="sm-main">
            <div class="sm-row">
              <span class="sm-card"><b></b><i></i><i></i></span>
              <span class="sm-card"><b></b><i></i><i></i></span>
              <span class="sm-card"><b></b><i></i><i></i></span>
            </div>
            <div class="sm-ai"><span class="sm-spark">✦</span><div><i></i><i></i><i></i></div></div>
            <div class="sm-prompt"><i></i><span></span></div>
          </div>
        </div>
      </div>`,
    puzzle: `
      <div class="px-scene">
        <span class="px-ring r1"></span>
        <span class="px-ring r2"></span>
        <div class="px-board">
          <span class="hot"></span><span></span><span class="dim"></span>
          <span></span><span class="hole"></span><span></span>
          <span class="dim"></span><span></span><span class="dim"></span>
        </div>
        <span class="px-float"></span>
        <span class="px-star">✦</span>
      </div>`,
    generic: `
      <div class="gen">
        <span class="gen-ring"></span>
        <span class="gen-ring two"></span>
        <span class="gen-mono"></span>
      </div>`
  };

  function buildArt(item, index) {
    const title = String(item.title || "").toLowerCase();
    const art = el("div", "art");
    art.setAttribute("aria-hidden", "true");

    if (title.includes("kanban") || title.includes("orisis")) {
      art.classList.add("art-kanban");
      art.innerHTML = ART.kanban;
    } else if (title.includes("study") || title.includes("tutor")) {
      art.classList.add("art-study");
      art.innerHTML = ART.study;
    } else if (title.includes("explorer") || title.includes("puzzle") || title.includes("game")) {
      art.classList.add("art-puzzle");
      art.innerHTML = ART.puzzle;
    } else {
      art.classList.add("art-generic");
      art.innerHTML = ART.generic;
      const mono = $(".gen-mono", art);
      if (mono) mono.textContent = initials(item.title || "Project " + (index + 1));
    }
    return art;
  }

  /* ------------------------------------------------------------------------
     Content renderers
     ------------------------------------------------------------------------ */

  function emptyCard(kicker, title, text) {
    const card = el("article", "empty-card reveal");
    const icon = el("div", "empty-icon", "✦");
    icon.setAttribute("aria-hidden", "true");
    const body = el("div", "empty-body");
    if (kicker) body.append(el("span", "kicker", kicker));
    body.append(el("h3", "", title), el("p", "", text));
    card.append(icon, body);
    return card;
  }

  function renderProjects(items) {
    const projects = items.filter((item) => item && item.type === "project");
    const list = $("#projects-list");
    if (!list) return;
    list.replaceChildren();

    if (!projects.length) {
      list.append(
        emptyCard(
          "Coming soon",
          "New work is on the way.",
          "Projects will appear here as soon as they go live. Check back shortly."
        )
      );
      return;
    }

    projects.forEach((item, index) => {
      const title = clean(item.title, 140) || "Untitled project";
      const description = clean(item.description, 2000);
      const href = safeUrl(item.link);
      const image = safeUrl(item.image_url);

      const row = el("article", "work-row reveal");
      const visual = href ? el("a", "work-visual") : el("div", "work-visual");

      if (href) {
        visual.href = href;
        visual.target = "_blank";
        visual.rel = "noopener noreferrer";
        visual.setAttribute("aria-label", title + " — open project in a new tab");
      }

      if (image) {
        const img = document.createElement("img");
        img.className = "work-img";
        img.src = image;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => {
          img.remove();
          visual.prepend(buildArt(item, index));
        });
        visual.append(img);
      } else {
        visual.append(buildArt(item, index));
      }

      visual.append(el("span", "work-num", pad2(index + 1)));

      if (href) {
        const arrow = el("span", "work-arrow");
        arrow.setAttribute("aria-hidden", "true");
        arrow.innerHTML = ARROW;
        visual.append(arrow);
      }

      const info = el("div", "work-info");
      const meta = el("div", "work-meta");
      meta.append(el("span", "idx", pad2(index + 1)), el("span", "rule"), el("span", "", "Project"));

      const heading = el("h3", "", title);
      info.append(meta, heading);
      if (description) info.append(el("p", "work-desc", description));

      if (href) {
        const cta = el("a", "work-cta");
        cta.href = href;
        cta.target = "_blank";
        cta.rel = "noopener noreferrer";
        cta.innerHTML = "<span>Visit live project</span>" + ARROW;
        info.append(cta);
      } else {
        info.append(el("span", "work-cta is-static", "Link coming soon"));
      }

      row.append(visual, info);
      list.append(row);
    });
  }

  function renderExperience(items) {
    const rows = items.filter((item) => item && item.type === "experience");
    const list = $("#experience-list");
    if (!list) return;
    list.replaceChildren();

    if (!rows.length) {
      list.append(
        emptyCard(
          "The journey",
          "Just getting started.",
          "Experience entries will appear here as the journey unfolds. The projects above are the first chapter."
        )
      );
      return;
    }

    rows.forEach((item, index) => {
      const title = clean(item.title, 140) || "Experience";
      const description = clean(item.description, 2000);
      const href = safeUrl(item.link);
      const image = safeUrl(item.image_url);

      const wrap = el("article", "timeline-item reveal");
      const card = el("div", "timeline-card");

      if (image) {
        const thumb = document.createElement("img");
        thumb.className = "timeline-thumb";
        thumb.src = image;
        thumb.alt = "";
        thumb.loading = "lazy";
        thumb.addEventListener("error", () => thumb.remove());
        card.append(thumb);
      }

      const main = el("div", "timeline-main");
      main.append(el("span", "timeline-tag", "Experience"), el("h3", "", title));
      if (description) main.append(el("p", "timeline-desc", description));

      if (href) {
        const cta = el("a", "work-cta");
        cta.href = href;
        cta.target = "_blank";
        cta.rel = "noopener noreferrer";
        cta.innerHTML = "<span>Learn more</span>" + ARROW;
        main.append(cta);
      }

      card.append(main, el("span", "timeline-index", pad2(index + 1)));
      wrap.append(card);
      list.append(wrap);
    });
  }

  function renderCertificates(items) {
    const rows = items.filter((item) => item && item.type === "certificate");
    const list = $("#certificates-list");
    if (!list) return;
    list.replaceChildren();

    if (!rows.length) {
      list.append(
        emptyCard(
          "Watch this space",
          "Coming soon.",
          "Certificates will appear here as they are earned. For now, the live projects above are the best place to see the work."
        )
      );
      return;
    }

    rows.forEach((item) => {
      const title = clean(item.title, 140) || "Certificate";
      const description = clean(item.description, 2000);
      const href = safeUrl(item.link);
      const image = safeUrl(item.image_url);

      const card = el("article", "cert-card reveal");
      const media = el("div", "cert-media");
      const placeholder = () => media.replaceChildren(el("span", "cert-placeholder", initials(title)));

      if (image) {
        const img = document.createElement("img");
        img.src = image;
        img.alt = "";
        img.loading = "lazy";
        img.addEventListener("error", placeholder);
        media.append(img);
      } else {
        placeholder();
      }

      const body = el("div", "cert-body");
      body.append(el("h3", "", title));
      if (description) body.append(el("p", "cert-desc", description));

      if (href) {
        const cta = el("a", "work-cta");
        cta.href = href;
        cta.target = "_blank";
        cta.rel = "noopener noreferrer";
        cta.innerHTML = "<span>Verify certificate</span>" + ARROW;
        body.append(cta);
      }

      card.append(media, body);
      list.append(card);
    });
  }

  function renderItems(items) {
    const list = Array.isArray(items) ? items.slice(0, 80) : [];
    renderProjects(list);
    renderExperience(list);
    renderCertificates(list);
    watchReveals();

    const count = list.filter((item) => item && item.type === "project").length;
    setProjectCount(count);
  }

  function setProjectCount(count) {
    if (state.projectCount === count) return;
    const node = $("#stat-projects");
    if (!node) return;

    state.projectCount = count;
    node.dataset.count = String(count);

    if (reduceMotion) {
      node.textContent = pad2(count);
      return;
    }

    const from = Number(node.textContent) || 0;
    const start = performance.now();
    const duration = 900;

    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = pad2(Math.round(from + (count - from) * eased));
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     Supabase (public read + message insert, protected by RLS)
     ------------------------------------------------------------------------ */

  async function fetchLiveContent() {
    if (!configured()) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);

    try {
      const headers = {
        apikey: anonKey,
        Authorization: "Bearer " + anonKey,
        Accept: "application/json"
      };
      const [profileRes, itemsRes] = await Promise.all([
        fetch(baseUrl + "/rest/v1/profile?id=eq.1&select=data", {
          headers,
          signal: controller.signal,
          cache: "no-store"
        }),
        fetch(baseUrl + "/rest/v1/items?select=id,type,title,description,image_url,link,position&order=position.asc", {
          headers,
          signal: controller.signal,
          cache: "no-store"
        })
      ]);

      if (!profileRes.ok || !itemsRes.ok) return null;

      const [profileRows, items] = await Promise.all([profileRes.json(), itemsRes.json()]);
      return {
        profile: profileRows && profileRows[0] && profileRows[0].data ? profileRows[0].data : null,
        items: Array.isArray(items) ? items : null
      };
    } catch (error) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  let revealObserver = null;

  function showAllReveals() {
    $$(".reveal:not(.watched)").forEach((node) => node.classList.add("in", "watched"));
  }

  function initReveal() {
    if (!("IntersectionObserver" in window) || reduceMotion) {
      showAllReveals();
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    watchReveals();
  }

  function watchReveals() {
    if (!revealObserver) {
      showAllReveals();
      return;
    }
    $$(".reveal:not(.watched)").forEach((node) => {
      node.classList.add("watched");
      revealObserver.observe(node);
    });
  }

  /* ------------------------------------------------------------------------
     Contact form
     ------------------------------------------------------------------------ */

  function setFormStatus(text, type) {
    const status = $("#form-status");
    if (!status) return;
    status.textContent = text || "";
    status.className = "form-status" + (type ? " " + type : "");
  }

  async function submitContact(event) {
    event.preventDefault();
    if (state.submittingContact) return;

    const form = event.currentTarget;
    const fields = form.elements;
    const name = clean(fields.name.value, 80);
    const email = validEmail(fields.email.value);
    const message = clean(fields.message.value, 2000);
    const honeypot = fields.website ? fields.website.value : "";
    const button = $("#cf-submit");
    const label = button ? button.querySelector("span") : null;

    if (honeypot) {
      form.reset();
      setFormStatus("Message sent — thank you! I'll get back to you soon.", "ok");
      return;
    }
    if (name.length < 1) {
      setFormStatus("Please add your name.", "error");
      fields.name.focus();
      return;
    }
    if (!email) {
      setFormStatus("Please enter a valid email address.", "error");
      fields.email.focus();
      return;
    }
    if (message.length < 2) {
      setFormStatus("Please write a short message.", "error");
      fields.message.focus();
      return;
    }
    if (!configured()) {
      setFormStatus("Messaging is not connected right now. Please email " + state.email + " directly.", "error");
      return;
    }

    state.submittingContact = true;
    if (button) button.disabled = true;
    if (label) label.textContent = "Sending…";
    setFormStatus("Sending your message…", "");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(baseUrl + "/rest/v1/messages", {
        method: "POST",
        signal: controller.signal,
        headers: {
          apikey: anonKey,
          Authorization: "Bearer " + anonKey,
          "Content-Type": "application/json",
          Accept: "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({ name, email, message })
      });

      if (!response.ok) {
        if (response.status === 400 || response.status === 422) {
          throw new Error("Please check your details and try again.");
        }
        throw new Error("Your message could not be sent right now.");
      }

      form.reset();
      setFormStatus("Message sent — thank you! I'll get back to you soon.", "ok");
    } catch (error) {
      const text =
        error && error.name === "AbortError"
          ? "That took too long to send."
          : (error && error.message) || "Your message could not be sent right now.";
      setFormStatus(text + " You can also email " + state.email + " directly.", "error");
    } finally {
      clearTimeout(timer);
      state.submittingContact = false;
      if (button) button.disabled = false;
      if (label) label.textContent = "Send message";
    }
  }

  /* ------------------------------------------------------------------------
     Chatbot
     ------------------------------------------------------------------------ */

  const history = [];

  function logNode() {
    return $("#log");
  }

  function scrollLog() {
    const log = logNode();
    if (log) log.scrollTop = log.scrollHeight;
  }

  function say(text, who) {
    const log = logNode();
    if (!log) return null;
    const message = el("p", "msg " + (who === "me" ? "me" : "bot"), text);
    log.append(message);
    scrollLog();
    return message;
  }

  function sayTyping() {
    const log = logNode();
    if (!log) return null;
    const bubble = el("p", "msg bot typing");
    bubble.setAttribute("aria-label", "Assistant is typing");
    bubble.append(el("i"), el("i"), el("i"));
    log.append(bubble);
    scrollLog();
    return bubble;
  }

  // Safe, tiny formatter for assistant replies: plain text, **bold** and dashes.
  // Everything is built with DOM nodes (textContent), never raw HTML.
  function appendInlineText(parent, text) {
    String(text)
      .split(/(\*\*[^*]+\*\*)/g)
      .forEach((part) => {
        if (!part) return;
        if (/^\*\*[^*]+\*\*$/.test(part)) parent.append(el("strong", "", part.slice(2, -2)));
        else parent.append(document.createTextNode(part));
      });
  }

  function renderReply(bubble, text) {
    if (!bubble) return;
    bubble.replaceChildren();
    String(text)
      .replace(/\r/g, "")
      .split("\n")
      .forEach((line) => {
        const trimmed = line.trim().replace(/^#{1,6}\s+/, "");
        if (!trimmed) {
          const gap = el("span", "msg-gap");
          gap.setAttribute("aria-hidden", "true");
          bubble.append(gap);
          return;
        }
        const bullet = trimmed.match(/^[-*•]\s+(.*)$/);
        const row = el("div", bullet ? "msg-line msg-bullet" : "msg-line");
        appendInlineText(row, bullet ? bullet[1] : trimmed);
        bubble.append(row);
      });
  }

  async function ask(rawQuestion) {
    if (state.busyChat) return;
    const question = String(rawQuestion || "").trim().slice(0, 500);
    if (!question) return;

    state.busyChat = true;
    const input = $("#q");
    const button = $("#qf button");
    const suggestions = $("#chat-suggestions");
    if (suggestions) suggestions.hidden = true;

    say(question, "me");
    history.push({ role: "user", content: question });
    const pending = sayTyping();

    if (button) button.disabled = true;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8) })
      });
      const data = await response.json().catch(() => ({}));

      if (pending) {
        pending.classList.remove("typing");
        pending.removeAttribute("aria-label");
      }

      if (!response.ok || !data.reply) {
        if (pending) pending.textContent = data.error || "The assistant could not answer. Please use the contact form.";
        history.pop();
        scrollLog();
        return;
      }

      const reply = String(data.reply).slice(0, 2000);
      renderReply(pending, reply);
      history.push({ role: "assistant", content: reply });
      if (history.length > 8) history.splice(0, history.length - 8);
      scrollLog();
    } catch (error) {
      if (pending) {
        pending.classList.remove("typing");
        pending.removeAttribute("aria-label");
        pending.textContent = "The chatbot could not be reached. Please use the contact form.";
      }
      history.pop();
      scrollLog();
    } finally {
      state.busyChat = false;
      if (button) button.disabled = false;
      if (input) input.focus();
    }
  }

  function initChat() {
    const fab = $("#fab");
    const chat = $("#chat");
    const input = $("#q");
    const form = $("#qf");
    const close = $("#chat-close");
    const suggestions = $("#chat-suggestions");
    if (!fab || !chat || !input || !form) return;

    const openChat = () => {
      chat.hidden = false;
      fab.setAttribute("aria-expanded", "true");
      window.requestAnimationFrame(() => input.focus());
    };

    const closeChat = (returnFocus) => {
      if (chat.hidden) return;
      chat.hidden = true;
      fab.setAttribute("aria-expanded", "false");
      if (returnFocus) fab.focus();
    };

    fab.addEventListener("click", () => {
      if (chat.hidden) openChat();
      else closeChat(true);
    });
    if (close) close.addEventListener("click", () => closeChat(true));

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const question = input.value;
      if (!question.trim() || state.busyChat) return;
      input.value = "";
      ask(question);
    });

    if (suggestions) {
      suggestions.addEventListener("click", (event) => {
        const target = event.target.closest("button");
        if (!target) return;
        ask(target.textContent);
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !chat.hidden) closeChat(true);
    });

    window.__closeChat = closeChat;
  }

  /* ------------------------------------------------------------------------
     Navigation, scroll progress, mobile menu
     ------------------------------------------------------------------------ */

  function initNavigation() {
    const top = $("#top");
    const bar = $("#bar");
    const navLinks = $$('.nav-links a[href^="#"]');
    const mobileLinks = $$('.mobile-nav a[data-nav]');
    const orderedSections = ["works", "about", "experience", "certificates", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function updateActive() {
      const marker = window.scrollY + window.innerHeight * 0.34;
      let current = "";
      orderedSections.forEach((section) => {
        if (section.offsetTop <= marker) current = section.id;
      });
      [...navLinks, ...mobileLinks].forEach((link) => {
        const active = link.getAttribute("href") === "#" + current;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
        if (top) top.classList.toggle("scrolled", window.scrollY > 24);
        updateActive();
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    const menu = $("#mobile-menu");
    const button = $("#menu-btn");
    if (!menu || !button) return;

    function setMenu(open) {
      menu.classList.toggle("open", open);
      menu.setAttribute("aria-hidden", String(!open));
      menu.inert = !open;
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", open);
      if (open && typeof window.__closeChat === "function") window.__closeChat(false);
    }

    menu.inert = true;
    button.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.classList.contains("open")) {
        setMenu(false);
        button.focus();
      }
    });
    const desktop = window.matchMedia("(min-width: 961px)");
    const onChange = (event) => {
      if (event.matches) setMenu(false);
    };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* ------------------------------------------------------------------------
     Extra motion: pointer spotlight, tilt, magnetic buttons, cursor
     ------------------------------------------------------------------------ */

  function initHeroMotion() {
    const hero = $(".hero");
    const wrap = $("#arch-wrap");
    if (!hero) return;

    if (!finePointer || reduceMotion) return;

    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      hero.style.setProperty("--mx", x + "px");
      hero.style.setProperty("--my", y + "px");

      if (wrap) {
        const rx = ((y / rect.height) - 0.5) * -7;
        const ry = ((x / rect.width) - 0.5) * 9;
        wrap.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      }
    });

    hero.addEventListener("pointerleave", () => {
      hero.style.removeProperty("--mx");
      hero.style.removeProperty("--my");
      if (wrap) wrap.style.transform = "";
    });
  }

  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    $$(".magnetic").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = "translate(" + (x * 0.16).toFixed(1) + "px," + (y * 0.26).toFixed(1) + "px)";
      });
      button.addEventListener("pointerleave", () => {
        button.style.transform = "";
      });
      button.addEventListener("blur", () => {
        button.style.transform = "";
      });
    });
  }

  function initCursor() {
    const cursor = $("#cursor");
    if (!cursor || !finePointer || reduceMotion) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;

    window.addEventListener("pointermove", (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      cursor.classList.add("on");
    }, { passive: true });

    document.addEventListener("pointerover", (event) => {
      const interactive = event.target.closest("a, button, input, textarea, .chip, .work-visual");
      cursor.classList.toggle("grow", Boolean(interactive));
    });

    document.documentElement.addEventListener("pointerleave", () => cursor.classList.remove("on"));

    function loop() {
      x += (targetX - x) * 0.2;
      y += (targetY - y) * 0.2;
      cursor.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) translate(-50%,-50%)";
      window.requestAnimationFrame(loop);
    }
    loop();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  function init() {
    document.documentElement.classList.add("js");

    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());

    initReveal();
    initChat();
    initNavigation();
    initHeroMotion();
    initMagnetic();

    const form = $("#cf");
    if (form) form.addEventListener("submit", submitContact);

    const projectList = $("#projects-list");
    if (projectList) {
      projectList.addEventListener("pointermove", (event) => {
        if (!finePointer || reduceMotion) return;
        const visual = event.target.closest(".work-visual");
        if (!visual) return;
        const rect = visual.getBoundingClientRect();
        visual.style.setProperty("--x", (event.clientX - rect.left).toFixed(0) + "px");
        visual.style.setProperty("--y", (event.clientY - rect.top).toFixed(0) + "px");
      });
    }

    // Paint the known portfolio facts immediately so the page is never empty,
    // then refresh with live Supabase content (the owner panel edits this data).
    applyProfile(FALLBACK.profile);
    renderItems(FALLBACK.items);
    initCursor();

    fetchLiveContent().then((live) => {
      if (!live) return;
      if (live.profile) applyProfile(live.profile);
      if (live.items) renderItems(live.items);
    });
  }

  init();
})();
