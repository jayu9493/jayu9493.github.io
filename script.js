(function () {
  "use strict";

  const TARGET_URL = "https://jayverse.in/";
  const REDIRECT_SECONDS = 12;

  /* ── Smart Auto-Redirect (pauses automatically when the visitor explores) ── */
  const redirectBar = document.getElementById("redirect-bar");
  const redirectStatus = document.getElementById("redirect-status");
  const redirectToggle = document.getElementById("redirect-toggle");
  const redirectFill = document.getElementById("redirect-fill");

  let remainingMs = REDIRECT_SECONDS * 1000;
  let lastTick = performance.now();
  let isPaused = false;
  let timerId = null;

  function renderCountdown() {
    if (!redirectStatus || !redirectFill || !redirectToggle || !redirectBar) return;
    const secs = Math.max(0, Math.ceil(remainingMs / 1000));
    const progress = Math.min(100, ((REDIRECT_SECONDS * 1000 - remainingMs) / (REDIRECT_SECONDS * 1000)) * 100);
    redirectFill.style.width = `${progress.toFixed(1)}%`;

    if (isPaused) {
      redirectBar.classList.add("is-paused");
      redirectStatus.innerHTML = "Preview mode active — <strong>explore at your own pace</strong>";
      redirectToggle.textContent = "Resume redirect";
    } else {
      redirectBar.classList.remove("is-paused");
      redirectStatus.innerHTML = `Opening <strong>jayverse.in</strong> in <strong>${secs}s</strong>`;
      redirectToggle.textContent = "Stay & preview";
    }
  }

  function pauseRedirect() {
    if (isPaused) return;
    isPaused = true;
    renderCountdown();
  }

  function resumeRedirect() {
    if (!isPaused) return;
    isPaused = false;
    lastTick = performance.now();
    renderCountdown();
  }

  function tick() {
    const now = performance.now();
    if (!isPaused) {
      remainingMs -= now - lastTick;
      if (remainingMs <= 0) {
        remainingMs = 0;
        renderCountdown();
        clearInterval(timerId);
        window.location.href = TARGET_URL;
        return;
      }
      renderCountdown();
    }
    lastTick = now;
  }

  if (redirectToggle) {
    redirectToggle.addEventListener("click", () => {
      if (isPaused) {
        remainingMs = Math.max(remainingMs, 5000);
        resumeRedirect();
      } else {
        pauseRedirect();
      }
    });
  }

  // Respect visitors who start reading, scrolling, or interacting
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    isPaused = true;
  }

  window.addEventListener("scroll", () => {
    if (window.scrollY > 36) pauseRedirect();
  }, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (["ArrowDown", "ArrowUp", "PageDown", "Space", "Tab"].includes(event.code)) {
      pauseRedirect();
    }
  });

  renderCountdown();
  timerId = window.setInterval(tick, 100);

  /* ── Interactive Preview Tabs ── */
  const tabButtons = Array.from(document.querySelectorAll("[data-tab-target]"));
  const tabPanels = Array.from(document.querySelectorAll("[data-tab-panel]"));

  function activateTab(targetId) {
    tabButtons.forEach((btn) => {
      const active = btn.getAttribute("data-tab-target") === targetId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    tabPanels.forEach((panel) => {
      const active = panel.getAttribute("data-tab-panel") === targetId;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      pauseRedirect();
      activateTab(btn.getAttribute("data-tab-target"));
    });
  });

  /* ── SCADA Preview Chart Toggle (Illustrative Waveforms) ── */
  const scadaButtons = Array.from(document.querySelectorAll("[data-scada-mode]"));
  const scadaPath = document.getElementById("scada-curve");
  const scadaArea = document.getElementById("scada-area");
  const scadaRef = document.getElementById("scada-ref-label");
  const scadaCaption = document.getElementById("scada-caption");

  const scadaModes = {
    frequency: {
      caption: "Illustrative 50.000 Hz nominal IEGC curve",
      refLabel: "50.000 Hz nominal",
      stroke: "#34d399",
      fill: "url(#scadaGradEmerald)",
      path: "M0,88 C42,76 74,102 118,86 C162,70 198,64 242,84 C286,104 328,96 372,72 C416,48 458,92 504,80 C550,68 594,88 640,78 C686,68 722,94 760,84",
      area: "M0,88 C42,76 74,102 118,86 C162,70 198,64 242,84 C286,104 328,96 372,72 C416,48 458,92 504,80 C550,68 594,88 640,78 C686,68 722,94 760,84 L760,164 L0,164 Z"
    },
    demand: {
      caption: "Illustrative intraday demand profile (MW)",
      refLabel: "Morning ramp · Peak band",
      stroke: "#38bdf8",
      fill: "url(#scadaGradSky)",
      path: "M0,126 C55,134 108,142 168,128 C228,114 272,74 332,60 C392,46 446,38 510,44 C574,50 618,64 676,54 C716,47 738,52 760,48",
      area: "M0,126 C55,134 108,142 168,128 C228,114 272,74 332,60 C392,46 446,38 510,44 C574,50 618,64 676,54 C716,47 738,52 760,48 L760,164 L0,164 Z"
    }
  };

  scadaButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      pauseRedirect();
      const mode = btn.getAttribute("data-scada-mode");
      const cfg = scadaModes[mode];
      if (!cfg || !scadaPath || !scadaArea || !scadaRef || !scadaCaption) return;

      scadaButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      scadaPath.setAttribute("d", cfg.path);
      scadaPath.setAttribute("stroke", cfg.stroke);
      scadaArea.setAttribute("d", cfg.area);
      scadaArea.setAttribute("fill", cfg.fill);
      scadaRef.textContent = cfg.refLabel;
      scadaCaption.textContent = cfg.caption;
    });
  });

  /* ── PowerMap Conceptual Node Inspector ── */
  const mapNodes = Array.from(document.querySelectorAll("[data-node-id]"));
  const inspKicker = document.getElementById("inspector-kicker");
  const inspTitle = document.getElementById("inspector-title");
  const inspBody = document.getElementById("inspector-body");
  const inspVoltage = document.getElementById("inspector-voltage");
  const inspLayer = document.getElementById("inspector-layer");
  const inspFeature = document.getElementById("inspector-feature");

  const nodeDetails = {
    anjar: {
      kicker: "Substation Node · Preview",
      title: "Anjar EHV Hub",
      body: "Central circle node linking incoming high-voltage corridors across the Kutch transmission network on PowerMap.",
      voltage: "220 kV / 66 kV",
      layer: "Primary Node",
      feature: "Interactive GIS Pin"
    },
    mundra: {
      kicker: "Corridor Terminal · Preview",
      title: "Mundra Coastal Link",
      body: "Schematic coastal generation corridor connecting industrial loads and bulk EHV lines. Full routes load in PowerMap.",
      voltage: "400 kV / 220 kV",
      layer: "Corridor Layer",
      feature: "KMZ Route Overlay"
    },
    bhuj: {
      kicker: "Substation Node · Preview",
      title: "Bhuj Grid Tie",
      body: "Western interconnector hub visualized alongside distance relay protection and substation coordinates.",
      voltage: "220 kV",
      layer: "Transmission Tie",
      feature: "Corridor Mapping"
    },
    gandhidham: {
      kicker: "Distribution Hub · Preview",
      title: "Gandhidham Feeder",
      body: "Urban and port-side step-down point illustrating the ≥ 66 kV network layers available on jayverse.in/powermap.",
      voltage: "66 kV",
      layer: "EHV Feeder",
      feature: "Layer Filtering"
    }
  };

  function selectNode(nodeId) {
    const info = nodeDetails[nodeId];
    if (!info || !inspTitle) return;

    mapNodes.forEach((node) => {
      node.classList.toggle("is-selected", node.getAttribute("data-node-id") === nodeId);
    });

    inspKicker.textContent = info.kicker;
    inspTitle.textContent = info.title;
    inspBody.textContent = info.body;
    inspVoltage.textContent = info.voltage;
    inspLayer.textContent = info.layer;
    inspFeature.textContent = info.feature;
  }

  mapNodes.forEach((node) => {
    const id = node.getAttribute("data-node-id");
    node.addEventListener("mouseenter", () => {
      pauseRedirect();
      selectNode(id);
    });
    node.addEventListener("click", () => {
      pauseRedirect();
      selectNode(id);
    });
    node.addEventListener("focus", () => selectNode(id));
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        pauseRedirect();
        selectNode(id);
      }
    });
  });

  /* ── Smooth Scroll Reveal ── */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }
})();
