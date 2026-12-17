/* SIMKLINIK Advance Interactive Flowchart & Architecture Engine */
(function () {
  const {
    ROLES,
    FLOW_ORDER,
    CROSS_FLOWS,
    MODULES,
    SWIMLANE_LANES,
    SWIMLANE_NODES,
    SWIMLANE_EDGES,
    SIM_SCENARIOS
  } = window.SIMKLINIK_DATA;

  const state = {
    viewMode: "tree", // 'tree' | 'flowchart'
    activeRole: "all",
    showDataFlows: true,
    branchesCollapsed: false,
    activeNodeId: null,
    activeTab: "visual", // 'visual' | 'steps' | 'req' | 'api'
    activeHotspot: 1,
    searchQuery: "",
    // Canvas pan/zoom
    scale: 0.92,
    panX: 30,
    panY: 16,
    isPanning: false,
    panStartX: 0,
    panStartY: 0,
    didDrag: false,
    // Swimlane simulation
    simScenarioKey: "umum_lab",
    simActive: false,
    simStepIdx: 0
  };

  /* DOM Refs */
  const el = {
    canvasViewport: document.getElementById("canvasViewport"),
    canvasStage: document.getElementById("canvasStage"),
    treeViewRoot: document.getElementById("treeViewRoot"),
    flowchartViewRoot: document.getElementById("flowchartViewRoot"),
    outlineViewRoot: document.getElementById("outlineViewRoot"),
    roleLensBar: document.getElementById("roleLensBar"),
    searchInput: document.getElementById("searchInput"),
    searchClear: document.getElementById("searchClear"),
    searchKbd: document.getElementById("searchKbd"),
    searchResultsPop: document.getElementById("searchResultsPop"),
    zoomLabel: document.getElementById("zoomLabel"),
    minimapDots: document.getElementById("minimapDots"),
    minimapRect: document.getElementById("minimapRect"),
    minimapBox: document.getElementById("minimapBox"),
    btnToggleFlows: document.getElementById("btnToggleFlows"),
    btnToggleBranches: document.getElementById("btnToggleBranches"),
    btnMobileOutline: document.getElementById("btnMobileOutline"),
    // Drawer
    backdrop: document.getElementById("inspectorBackdrop"),
    drawerTitle: document.getElementById("drawerTitle"),
    drawerBreadcrumb: document.getElementById("drawerBreadcrumb"),
    drawerBadge: document.getElementById("drawerBadge"),
    drawerCounter: document.getElementById("drawerCounter"),
    drawerSummary: document.getElementById("drawerSummary"),
    mockupRoute: document.getElementById("mockupRoute"),
    mockupRoleBadge: document.getElementById("mockupRoleBadge"),
    mockupBody: document.getElementById("mockupBody"),
    hsNum: document.getElementById("hsNum"),
    hsTitle: document.getElementById("hsTitle"),
    hsDesc: document.getElementById("hsDesc"),
    hsList: document.getElementById("hsList"),
    stepsContainer: document.getElementById("stepsContainer"),
    frList: document.getElementById("frList"),
    vrList: document.getElementById("vrList"),
    rbacList: document.getElementById("rbacList"),
    intList: document.getElementById("intList"),
    apiMethodEndpoint: document.getElementById("apiMethodEndpoint"),
    apiTables: document.getElementById("apiTables"),
    apiStateFlow: document.getElementById("apiStateFlow"),
    apiPayload: document.getElementById("apiPayload"),
    btnPrevNode: document.getElementById("btnPrevNode"),
    btnNextNode: document.getElementById("btnNextNode"),
    btnNextNodeLabel: document.getElementById("btnNextNodeLabel")
  };

  /* Interactive Demo Callbacks inside Mockups */
  window.calcDemoBmi = function () {
    const w = parseFloat(document.getElementById("ttvWeight")?.value || "0");
    const h = parseFloat(document.getElementById("ttvHeight")?.value || "0");
    const out = document.getElementById("ttvBmiOut");
    if (!out || !w || !h) return;
    const bmi = w / Math.pow(h / 100, 2);
    let cat = "Normal";
    if (bmi < 18.5) cat = "Kurus";
    else if (bmi >= 25 && bmi < 30) cat = "Berlebih";
    else if (bmi >= 30) cat = "Obesitas";
    out.textContent = `${bmi.toFixed(1)} (${cat})`;
  };

  window.addDemoRx = function () {
    const sel = document.getElementById("rxDemoSelect");
    const tbody = document.getElementById("rxDemoBody");
    if (!sel || !tbody) return;
    const [name, qty, signa, price] = sel.value.split("|");
    const total = Number(qty) * Number(price);
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${name}</td><td class="tabular">${qty}</td><td>${signa}</td><td class="tabular">Rp ${total.toLocaleString("id-ID")}</td>`;
    tbody.appendChild(tr);
  };

  window.calcDemoChange = function () {
    const paid = Number(document.getElementById("cashPaidInput")?.value || 0);
    const out = document.getElementById("cashChangeOut");
    if (!out) return;
    const diff = paid - 270000;
    out.textContent = diff >= 0 ? `Rp ${diff.toLocaleString("id-ID")}` : `Kurang Rp ${Math.abs(diff).toLocaleString("id-ID")}`;
    out.style.color = diff >= 0 ? "var(--accent-pharmacy)" : "var(--accent-danger)";
  };

  /* Tree Structure Definition */
  const TREE_BRANCHES = [
    {
      id: "master_data",
      branchDomId: "br-master",
      children: [
        { id: "poli" },
        { id: "dokter" },
        { id: "karyawan" },
        { id: "master_obat" },
        { id: "master_tindakan" },
        { id: "master_penjamin" }
      ]
    },
    {
      id: "pendaftaran",
      branchDomId: "br-pendaftaran",
      children: [{ id: "pasien" }, { id: "antrean_tv" }]
    },
    {
      id: "pelayanan",
      branchDomId: "br-pelayanan",
      children: [
        {
          id: "pelayanan_poli",
          branchDomId: "br-poli-dokter",
          children: [
            {
              id: "pelayanan_dokter",
              branchDomId: "br-dokter-subs",
              children: [
                { id: "dokter_soap" },
                { id: "dokter_diagnosa" },
                { id: "dokter_tindakan" },
                { id: "dokter_resep" },
                { id: "dokter_penunjang" }
              ]
            }
          ]
        },
        { id: "rme_riwayat" }
      ]
    },
    {
      id: "penunjang_farmasi",
      branchDomId: "br-penunjang",
      children: [
        { id: "unit_lab" },
        { id: "unit_radiologi" },
        { id: "farmasi_resep" },
        { id: "farmasi_stok" }
      ]
    },
    {
      id: "kasir_bridging",
      branchDomId: "br-kasir",
      children: [{ id: "kasir_billing" }, { id: "bridging_bpjs" }, { id: "bridging_satusehat" }]
    },
    {
      id: "laporan",
      branchDomId: "br-laporan",
      children: [{ id: "laporan_lainnya" }]
    }
  ];

  function renderNodeCard(nodeId, variant) {
    const m = MODULES[nodeId];
    if (!m) return "";
    const isRoot = variant === "root";
    const isBranch = variant === "branch";
    const roleMatch = state.activeRole === "all" || m.roles.includes(state.activeRole);
    const searchMatch = isNodeMatchedBySearch(m, state.searchQuery);
    const dimClass = (!roleMatch || (state.searchQuery && !searchMatch)) ? "is-dimmed" : "";
    const hiClass = state.searchQuery && searchMatch ? "is-highlighted" : "";
    const selClass = state.activeNodeId === nodeId ? "is-selected" : "";
    const roleBadgeHtml =
      state.activeRole !== "all" && roleMatch
        ? `<span class="node-role-badge">${state.activeRole}</span>`
        : "";

    return `
      <button type="button" data-node="${m.id}" data-domain="${m.domain}"
        class="node-card ${isRoot ? "node-card--root" : ""} ${isBranch ? "node-card--branch" : ""} ${selClass} ${dimClass} ${hiClass}">
        <div class="node-top">
          <span class="node-tag">${m.badge}</span>
          ${roleBadgeHtml}
        </div>
        <div class="node-title">${m.short}</div>
        <div class="node-desc">${m.title.split("—")[1]?.trim() || m.summary.slice(0, 56)}</div>
        <div class="node-footer">
          <span class="mono" style="font-size:0.65rem;opacity:0.85;">${m.route.replace("/simklinik", "")}</span>
          <span>Detail &rarr;</span>
        </div>
      </button>`;
  }

  function renderNestedList(items, listClass) {
    return items
      .map((item) => {
        const hasKids = Array.isArray(item.children) && item.children.length > 0;
        const toggleBtn = hasKids
          ? `<button type="button" class="branch-toggle-btn" data-toggle="${item.branchDomId}" title="Buka/Tutup sub-menu" aria-label="Buka atau tutup cabang">−</button>`
          : "";
        const subHtml = hasKids
          ? `<ul id="${item.branchDomId}" class="nested-sublist">${renderNestedList(item.children, "nested-sublist")}</ul>`
          : "";
        return `
          <li>
            <div style="display:flex;flex-direction:column;align-items:center;">
              ${renderNodeCard(item.id, "leaf")}
              ${toggleBtn}
            </div>
            ${subHtml}
          </li>`;
      })
      .join("");
  }

  function renderTree() {
    const branchesHtml = TREE_BRANCHES.map(
      (br) => `
      <li class="branch-col">
        <div style="width:100%;display:flex;flex-direction:column;align-items:center;">
          ${renderNodeCard(br.id, "branch")}
          <button type="button" class="branch-toggle-btn" data-toggle="${br.branchDomId}" title="Buka/Tutup cabang ${br.id}" aria-label="Toggle cabang">−</button>
        </div>
        <ul id="${br.branchDomId}" class="branch-sublist">
          ${renderNestedList(br.children, "branch-sublist")}
        </ul>
      </li>`
    ).join("");

    el.treeViewRoot.innerHTML = `
      <svg id="dataFlowSvg" class="data-flow-svg" aria-hidden="true">
        <defs>
          <marker id="arrowFlow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#1d4ed8"></polygon>
          </marker>
        </defs>
      </svg>
      <div class="tree-root-wrap">
        <div style="display:flex;flex-direction:column;align-items:center;">
          ${renderNodeCard("login", "root")}
          <button type="button" class="branch-toggle-btn" data-toggle="br-root" title="Buka/Tutup semua cabang utama" aria-label="Toggle semua cabang">−</button>
        </div>
        <ul id="br-root" class="tree-branches">
          ${branchesHtml}
        </ul>
      </div>`;

    attachTreeListeners();
    requestAnimationFrame(() => {
      drawCrossBranchFlows();
      updateMinimap();
    });
  }

  function drawCrossBranchFlows() {
    const svg = document.getElementById("dataFlowSvg");
    if (!svg) return;
    // Keep defs
    const defs = svg.querySelector("defs")?.outerHTML || "";
    if (!state.showDataFlows || state.viewMode !== "tree") {
      svg.innerHTML = defs;
      return;
    }

    const stageRect = el.canvasStage.getBoundingClientRect();
    const s = state.scale || 1;
    let pathsHtml = defs;

    CROSS_FLOWS.forEach((edge, idx) => {
      const fromEl = el.treeViewRoot.querySelector(`.node-card[data-node="${edge.from}"]`);
      const toEl = el.treeViewRoot.querySelector(`.node-card[data-node="${edge.to}"]`);
      if (!fromEl || !toEl || fromEl.offsetParent === null || toEl.offsetParent === null) return;

      const r1 = fromEl.getBoundingClientRect();
      const r2 = toEl.getBoundingClientRect();

      const x1 = (r1.right - stageRect.left) / s;
      const y1 = (r1.top + r1.height / 2 - stageRect.top) / s;
      const x2 = (r2.left - stageRect.left) / s;
      const y2 = (r2.top + r2.height / 2 - stageRect.top) / s;

      const dx = Math.abs(x2 - x1);
      const curveOffset = Math.max(45, dx * 0.35);
      const cx1 = x1 + (x2 >= x1 ? curveOffset : -curveOffset);
      const cx2 = x2 - (x2 >= x1 ? curveOffset : -curveOffset);
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${(y1 - 18).toFixed(1)}, ${cx2.toFixed(1)} ${(y2 - 18).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

      const isRel = state.activeNodeId && (edge.from === state.activeNodeId || edge.to === state.activeNodeId);
      const isDim = state.activeNodeId && !isRel;
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2 - 12;

      pathsHtml += `
        <path d="${d}" class="flow-path ${isRel ? "is-active" : ""} ${isDim ? "is-dimmed" : ""}" marker-end="url(#arrowFlow)"></path>
        <text x="${midX.toFixed(1)}" y="${midY.toFixed(1)}" text-anchor="middle" class="flow-path-label ${isRel ? "is-visible" : ""}">${edge.label}</text>`;
    });

    svg.innerHTML = pathsHtml;
  }

  /* Mode 2: Swimlane End-to-End Flowchart */
  function renderFlowchart() {
    const scenario = SIM_SCENARIOS[state.simScenarioKey];
    const currentSimStep = state.simActive ? scenario.steps[state.simStepIdx] : null;
    const visitedSet = new Set(
      state.simActive ? scenario.steps.slice(0, state.simStepIdx).map((s) => s.node) : []
    );

    const rowsHtml = SWIMLANE_LANES.map((lane, laneIdx) => {
      let cellsHtml = "";
      for (let c = 0; c < 9; c++) {
        const node = SWIMLANE_NODES.find((n) => n.lane === laneIdx && n.col === c);
        if (!node) {
          cellsHtml += `<div class="fc-cell"></div>`;
          continue;
        }
        let cls = "fc-node";
        if (node.type === "terminal") cls += " fc-node--terminal";
        if (node.type === "terminal-end") cls += " fc-node--terminal is-end";
        if (node.type === "decision") cls += " fc-node--decision";

        if (state.simActive) {
          if (currentSimStep && currentSimStep.node === node.id) cls += " is-sim-current";
          else if (visitedSet.has(node.id)) cls += " is-sim-visited";
          else cls += " is-sim-muted";
        }

        cellsHtml += `
          <div class="fc-cell">
            <button type="button" class="${cls}" data-fc-node="${node.id}" data-module-id="${node.moduleId}">
              ${node.step ? `<div class="fc-step-num">LANGKAH ${node.step}</div>` : ""}
              <div class="fc-title">${node.title}</div>
              <div class="fc-sub">${node.sub}</div>
            </button>
          </div>`;
      }
      return `
        <div class="swimlane-row">
          <div class="swimlane-label">
            ${lane.title}
            <span>${lane.sub}</span>
          </div>
          ${cellsHtml}
        </div>`;
    }).join("");

    el.flowchartViewRoot.innerHTML = `
      <div class="flowchart-wrap">
        <div class="flowchart-controls-bar">
          <div>
            <div style="font-size:0.95rem;font-weight:700;color:var(--ink-primary);">Flowchart Proses Pasien End-to-End (Swimlane Lintas Unit)</div>
            <div style="font-size:0.76rem;color:var(--ink-muted);">Klik kotak mana saja untuk membuka UI & spesifikasi modul terkait, atau jalankan simulasi alur pasien.</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
            <select id="simScenarioSelect" class="mk-input" style="width:auto;min-width:250px;">
              <option value="umum_lab" ${state.simScenarioKey === "umum_lab" ? "selected" : ""}>${SIM_SCENARIOS.umum_lab.name}</option>
              <option value="bpjs_langsung" ${state.simScenarioKey === "bpjs_langsung" ? "selected" : ""}>${SIM_SCENARIOS.bpjs_langsung.name}</option>
            </select>
            <button type="button" id="btnToggleSim" class="btn ${state.simActive ? "btn-clinical" : "btn-primary"}">
              ${state.simActive ? "Hentikan Simulasi" : "Jalankan Simulasi Pasien"}
            </button>
          </div>
        </div>

        <div class="sim-banner ${state.simActive ? "is-active" : ""}" id="simBanner">
          <div>
            <div class="mono" style="font-size:0.72rem;font-weight:700;color:var(--accent-primary);">
              SIMULASI LANGKAH ${state.simStepIdx + 1} / ${scenario.steps.length}
            </div>
            <div style="font-size:0.84rem;font-weight:600;color:var(--ink-primary);margin-top:2px;">
              ${currentSimStep ? currentSimStep.note : ""}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button type="button" id="btnSimPrev" class="btn" ${state.simStepIdx === 0 ? "disabled" : ""}>&larr; Mundur</button>
            <button type="button" id="btnSimNext" class="btn btn-primary">${state.simStepIdx >= scenario.steps.length - 1 ? "Ulangi" : "Lanjut &rarr;"}</button>
          </div>
        </div>

        <div class="swimlane-board" id="swimlaneBoard">
          <svg id="fcSvgLayer" class="fc-svg-layer" aria-hidden="true">
            <defs>
              <marker id="fcArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#1d4ed8"></polygon></marker>
              <marker id="fcArrowYes" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#047857"></polygon></marker>
              <marker id="fcArrowNo" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#b45309"></polygon></marker>
            </defs>
          </svg>
          ${rowsHtml}
        </div>
      </div>`;

    attachFlowchartListeners();
    requestAnimationFrame(() => {
      drawSwimlaneEdges();
      updateMinimap();
    });
  }

  function drawSwimlaneEdges() {
    const svg = document.getElementById("fcSvgLayer");
    const board = document.getElementById("swimlaneBoard");
    if (!svg || !board) return;
    const defs = svg.querySelector("defs")?.outerHTML || "";
    const bRect = board.getBoundingClientRect();
    const s = state.scale || 1;
    let out = defs;

    SWIMLANE_EDGES.forEach((edge) => {
      const n1 = board.querySelector(`[data-fc-node="${edge.from}"]`);
      const n2 = board.querySelector(`[data-fc-node="${edge.to}"]`);
      if (!n1 || !n2) return;
      const r1 = n1.getBoundingClientRect();
      const r2 = n2.getBoundingClientRect();

      const c1x = (r1.left + r1.width / 2 - bRect.left) / s;
      const c1y = (r1.top + r1.height / 2 - bRect.top) / s;
      const c2x = (r2.left + r2.width / 2 - bRect.left) / s;
      const c2y = (r2.top + r2.height / 2 - bRect.top) / s;

      let x1 = c1x, y1 = c1y, x2 = c2x, y2 = c2y;
      if (Math.abs(c2x - c1x) > Math.abs(c2y - c1y)) {
        x1 = c2x > c1x ? (r1.right - bRect.left) / s : (r1.left - bRect.left) / s;
        x2 = c2x > c1x ? (r2.left - bRect.left) / s : (r2.right - bRect.left) / s;
      } else {
        y1 = c2y > c1y ? (r1.bottom - bRect.top) / s : (r1.top - bRect.top) / s;
        y2 = c2y > c1y ? (r2.top - bRect.top) / s : (r2.bottom - bRect.top) / s;
      }

      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${mx.toFixed(1)} ${y1.toFixed(1)}, ${mx.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      let stroke = "#1d4ed8";
      let marker = "url(#fcArrow)";
      if (edge.kind === "yes") { stroke = "#047857"; marker = "url(#fcArrowYes)"; }
      if (edge.kind === "no") { stroke = "#b45309"; marker = "url(#fcArrowNo)"; }

      out += `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="2" marker-end="${marker}" opacity="0.82"></path>`;
      if (edge.label) {
        out += `<text x="${mx.toFixed(1)}" y="${(my - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-sans)" font-size="10.5" font-weight="700" fill="${stroke}" paint-order="stroke" stroke="#ffffff" stroke-width="4">${edge.label}</text>`;
      }
    });

    svg.innerHTML = out;
  }

  function attachFlowchartListeners() {
    document.getElementById("simScenarioSelect")?.addEventListener("change", (e) => {
      state.simScenarioKey = e.target.value;
      state.simStepIdx = 0;
      renderFlowchart();
    });
    document.getElementById("btnToggleSim")?.addEventListener("click", () => {
      state.simActive = !state.simActive;
      state.simStepIdx = 0;
      renderFlowchart();
    });
    document.getElementById("btnSimPrev")?.addEventListener("click", () => {
      if (state.simStepIdx > 0) {
        state.simStepIdx--;
        renderFlowchart();
      }
    });
    document.getElementById("btnSimNext")?.addEventListener("click", () => {
      const total = SIM_SCENARIOS[state.simScenarioKey].steps.length;
      state.simStepIdx = state.simStepIdx >= total - 1 ? 0 : state.simStepIdx + 1;
      renderFlowchart();
    });
    el.flowchartViewRoot.querySelectorAll("[data-module-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.didDrag) return;
        openInspector(btn.getAttribute("data-module-id"));
      });
    });
  }

  /* Mobile Compact Outline View */
  function renderOutlineView() {
    const groups = [
      { title: "Gerbang Utama", ids: ["login"] },
      { title: "Master Data", ids: ["master_data", "poli", "dokter", "karyawan", "master_obat", "master_tindakan", "master_penjamin"] },
      { title: "Pendaftaran & Antrean", ids: ["pendaftaran", "pasien", "antrean_tv"] },
      { title: "Pelayanan Klinis (RME)", ids: ["pelayanan", "pelayanan_poli", "pelayanan_dokter", "dokter_soap", "dokter_diagnosa", "dokter_tindakan", "dokter_resep", "dokter_penunjang", "rme_riwayat"] },
      { title: "Penunjang & Farmasi", ids: ["penunjang_farmasi", "unit_lab", "unit_radiologi", "farmasi_resep", "farmasi_stok"] },
      { title: "Kasir & Bridging Nasional", ids: ["kasir_bridging", "kasir_billing", "bridging_bpjs", "bridging_satusehat"] },
      { title: "Laporan & Analitik", ids: ["laporan", "laporan_lainnya"] }
    ];

    el.outlineViewRoot.innerHTML = groups
      .map((g) => {
        const cards = g.ids.map((id) => renderNodeCard(id, "leaf")).join("");
        return `
          <section class="outline-group">
            <h3 class="outline-group-title">${g.title} <span class="node-tag tabular">${g.ids.length}</span></h3>
            <div class="outline-list">${cards}</div>
          </section>`;
      })
      .join("");

    el.outlineViewRoot.querySelectorAll(".node-card[data-node]").forEach((btn) => {
      btn.addEventListener("click", () => openInspector(btn.getAttribute("data-node")));
    });
  }

  /* Tree Event Listeners */
  function attachTreeListeners() {
    el.treeViewRoot.querySelectorAll(".node-card[data-node]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.didDrag) return;
        openInspector(btn.getAttribute("data-node"));
      });
      btn.addEventListener("mouseenter", () => {
        if (!state.activeNodeId) {
          highlightHoveredEdges(btn.getAttribute("data-node"));
        }
      });
      btn.addEventListener("mouseleave", () => {
        if (!state.activeNodeId) {
          highlightHoveredEdges(null);
        }
      });
    });

    el.treeViewRoot.querySelectorAll(".branch-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetId = btn.getAttribute("data-toggle");
        const ul = document.getElementById(targetId);
        if (!ul) return;
        const hidden = ul.classList.toggle("is-collapsed");
        btn.textContent = hidden ? "+" : "−";
        requestAnimationFrame(() => {
          drawCrossBranchFlows();
          updateMinimap();
        });
      });
    });
  }

  function highlightHoveredEdges(nodeId) {
    const svg = document.getElementById("dataFlowSvg");
    if (!svg) return;
    const paths = svg.querySelectorAll(".flow-path");
    const labels = svg.querySelectorAll(".flow-path-label");
    CROSS_FLOWS.forEach((edge, i) => {
      const p = paths[i];
      const lbl = labels[i];
      if (!p || !lbl) return;
      if (!nodeId) {
        p.classList.remove("is-active", "is-dimmed");
        lbl.classList.remove("is-visible");
      } else {
        const rel = edge.from === nodeId || edge.to === nodeId;
        p.classList.toggle("is-active", rel);
        p.classList.toggle("is-dimmed", !rel);
        lbl.classList.toggle("is-visible", rel);
      }
    });
  }

  /* Search Logic */
  function isNodeMatchedBySearch(m, q) {
    if (!q) return true;
    const needle = q.toLowerCase();
    const hay = [
      m.short,
      m.title,
      m.route,
      m.summary,
      m.roles.join(" "),
      m.fr.join(" "),
      m.vr.join(" "),
      m.integration.join(" "),
      m.api.endpoint,
      m.api.dbTables.join(" "),
      m.steps.map((s) => `${s.step} ${s.role} ${s.action} ${s.response}`).join(" ")
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(needle);
  }

  function updateSearch() {
    const q = el.searchInput.value.trim();
    state.searchQuery = q;
    el.searchClear.classList.toggle("is-visible", q.length > 0);
    el.searchKbd.style.display = q.length > 0 ? "none" : "inline-block";

    if (q.length > 0) {
      // Expand all branches so results are visible
      document.querySelectorAll(".is-collapsed").forEach((u) => u.classList.remove("is-collapsed"));
      document.querySelectorAll(".branch-toggle-btn").forEach((b) => (b.textContent = "−"));
    }

    const matches = Object.values(MODULES).filter((m) => isNodeMatchedBySearch(m, q));
    if (q.length > 0) {
      el.searchResultsPop.innerHTML =
        matches.length > 0
          ? matches
              .slice(0, 10)
              .map(
                (m) => `
              <button type="button" class="search-result-item" data-jump="${m.id}">
                <span class="search-result-title">${m.title}</span>
                <span class="search-result-meta">${m.route} · Role: ${m.roles.join(", ")}</span>
              </button>`
              )
              .join("")
          : `<div style="padding:10px;font-size:0.78rem;color:var(--ink-muted);">Tidak ada modul atau spesifikasi yang cocok dengan "${q}".</div>`;
      el.searchResultsPop.classList.add("is-open");

      el.searchResultsPop.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          el.searchResultsPop.classList.remove("is-open");
          openInspector(btn.getAttribute("data-jump"));
        });
      });
    } else {
      el.searchResultsPop.classList.remove("is-open");
    }

    renderActiveView();
  }

  /* Role Lens Bar */
  function renderRoleLens() {
    el.roleLensBar.innerHTML =
      `<span class="toolbar-label">Filter Role (RBAC):</span>` +
      ROLES.map(
        (r) => `
        <button type="button" class="role-pill ${state.activeRole === r.id ? "is-active" : ""}" data-role="${r.id}">
          ${r.label}
        </button>`
      ).join("");

    el.roleLensBar.querySelectorAll("[data-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeRole = btn.getAttribute("data-role");
        renderRoleLens();
        renderActiveView();
      });
    });
  }

  /* Pan, Zoom & Minimap */
  function applyStageTransform() {
    el.canvasStage.style.transform = `translate3d(${state.panX}px, ${state.panY}px, 0) scale(${state.scale})`;
    el.zoomLabel.textContent = `${Math.round(state.scale * 100)}%`;
    updateMinimap();
  }

  function fitToViewport() {
    const vp = el.canvasViewport.getBoundingClientRect();
    const contentW = el.canvasStage.scrollWidth || 1680;
    const contentH = el.canvasStage.scrollHeight || 920;
    const scaleX = (vp.width - 48) / contentW;
    const scaleY = (vp.height - 80) / contentH;
    state.scale = Math.min(1.05, Math.max(0.45, Math.min(scaleX, scaleY)));
    state.panX = Math.max(16, (vp.width - contentW * state.scale) / 2);
    state.panY = 8;
    applyStageTransform();
  }

  function updateMinimap() {
    if (!el.minimapDots || !el.minimapRect) return;
    const vp = el.canvasViewport.getBoundingClientRect();
    const stageW = Math.max(el.canvasStage.scrollWidth, 1200);
    const stageH = Math.max(el.canvasStage.scrollHeight, 700);
    const mmW = 168;
    const mmH = 104;
    const ratio = Math.min(mmW / stageW, mmH / stageH);

    // Draw tiny rectangles for visible nodes
    const nodes = el.canvasStage.querySelectorAll(".node-card, .fc-node");
    const sRect = el.canvasStage.getBoundingClientRect();
    let rects = "";
    nodes.forEach((n) => {
      if (n.offsetParent === null) return;
      const r = n.getBoundingClientRect();
      const nx = ((r.left - sRect.left) / state.scale) * ratio;
      const ny = ((r.top - sRect.top) / state.scale) * ratio;
      const nw = Math.max(4, (r.width / state.scale) * ratio);
      const nh = Math.max(3, (r.height / state.scale) * ratio);
      const isSel = n.getAttribute("data-node") === state.activeNodeId;
      rects += `<rect x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" width="${nw.toFixed(1)}" height="${nh.toFixed(1)}" rx="1.5" fill="${isSel ? "#b45309" : "#93c5fd"}"></rect>`;
    });
    el.minimapDots.innerHTML = rects;

    // Viewport rectangle
    const vx = (-state.panX / state.scale) * ratio;
    const vy = (-state.panY / state.scale) * ratio;
    const vw = (vp.width / state.scale) * ratio;
    const vh = (vp.height / state.scale) * ratio;
    el.minimapRect.style.transform = `translate3d(${Math.max(0, vx)}px, ${Math.max(0, vy)}px, 0)`;
    el.minimapRect.style.width = `${Math.min(mmW, Math.max(18, vw))}px`;
    el.minimapRect.style.height = `${Math.min(mmH, Math.max(14, vh))}px`;
  }

  function setupPanZoom() {
    el.canvasViewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, input, select, .minimap-box, .hud-legend")) return;
      state.isPanning = true;
      state.didDrag = false;
      state.panStartX = e.clientX - state.panX;
      state.panStartY = e.clientY - state.panY;
      el.canvasViewport.classList.add("is-panning");
    });

    window.addEventListener("pointermove", (e) => {
      if (!state.isPanning) return;
      const nx = e.clientX - state.panStartX;
      const ny = e.clientY - state.panStartY;
      if (Math.abs(nx - state.panX) > 4 || Math.abs(ny - state.panY) > 4) {
        state.didDrag = true;
      }
      state.panX = nx;
      state.panY = ny;
      applyStageTransform();
    });

    window.addEventListener("pointerup", () => {
      if (state.isPanning) {
        state.isPanning = false;
        el.canvasViewport.classList.remove("is-panning");
        setTimeout(() => {
          state.didDrag = false;
        }, 40);
      }
    });

    el.canvasViewport.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.08 : -0.08;
          state.scale = Math.min(1.4, Math.max(0.45, Number((state.scale + delta).toFixed(2))));
          applyStageTransform();
        } else {
          state.panX -= e.deltaX * 0.6;
          state.panY -= e.deltaY * 0.6;
          applyStageTransform();
        }
      },
      { passive: false }
    );

    document.getElementById("btnZoomIn").addEventListener("click", () => {
      state.scale = Math.min(1.4, Number((state.scale + 0.1).toFixed(2)));
      applyStageTransform();
    });
    document.getElementById("btnZoomOut").addEventListener("click", () => {
      state.scale = Math.max(0.45, Number((state.scale - 0.1).toFixed(2)));
      applyStageTransform();
    });
    document.getElementById("btnZoomReset").addEventListener("click", () => {
      state.scale = 1;
      state.panX = 32;
      state.panY = 16;
      applyStageTransform();
    });
    document.getElementById("btnFitCanvas").addEventListener("click", fitToViewport);

    el.minimapBox.addEventListener("click", (e) => {
      const rect = el.minimapBox.getBoundingClientRect();
      const stageW = Math.max(el.canvasStage.scrollWidth, 1200);
      const stageH = Math.max(el.canvasStage.scrollHeight, 700);
      const ratio = Math.min(168 / stageW, 104 / stageH);
      const clickX = (e.clientX - rect.left) / ratio;
      const clickY = (e.clientY - rect.top) / ratio;
      const vp = el.canvasViewport.getBoundingClientRect();
      state.panX = vp.width / 2 - clickX * state.scale;
      state.panY = vp.height / 2 - clickY * state.scale;
      applyStageTransform();
    });
  }

  /* Inspector Drawer */
  function openInspector(nodeId, preserveTab) {
    const m = MODULES[nodeId];
    if (!m) return;
    state.activeNodeId = nodeId;
    state.activeHotspot = 1;

    el.drawerBadge.textContent = m.badge;
    el.drawerBreadcrumb.textContent = m.path;
    el.drawerTitle.textContent = m.title;
    el.drawerSummary.textContent = m.summary;
    el.mockupRoute.textContent = m.route;
    el.mockupRoleBadge.textContent = `Role: ${m.roles.join(", ")}`;

    const idx = FLOW_ORDER.indexOf(nodeId);
    el.drawerCounter.textContent = `${idx + 1} / ${FLOW_ORDER.length}`;
    const prevId = FLOW_ORDER[(idx - 1 + FLOW_ORDER.length) % FLOW_ORDER.length];
    const nextId = FLOW_ORDER[(idx + 1) % FLOW_ORDER.length];
    el.btnPrevNode.setAttribute("data-target", prevId);
    el.btnNextNode.setAttribute("data-target", nextId);
    el.btnNextNodeLabel.textContent = `Lanjut ke ${MODULES[nextId].short}`;

    renderHotspot(1);

    el.stepsContainer.innerHTML = m.steps
      .map(
        (s) => `
        <div class="step-card">
          <div class="step-head">
            <strong style="font-size:0.84rem;color:var(--accent-primary);">${s.step}</strong>
            <span class="node-tag">${s.role}</span>
          </div>
          <div style="font-size:0.81rem;color:var(--ink-primary);">${s.action}</div>
          <div class="step-resp"><strong>Respon Sistem:</strong> ${s.response}</div>
        </div>`
      )
      .join("");

    el.frList.innerHTML = m.fr.map((f) => `<li>${f}</li>`).join("");
    el.vrList.innerHTML = m.vr.map((v) => `<li>${v}</li>`).join("");
    el.rbacList.innerHTML = m.rbac
      .map(
        (r) => `
        <div class="mk-box" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:0.78rem;">${r.role}</strong>
          <span style="font-size:0.75rem;color:var(--ink-secondary);">${r.access}</span>
        </div>`
      )
      .join("");
    el.intList.innerHTML = m.integration.map((i) => `<li>${i}</li>`).join("");

    el.apiMethodEndpoint.textContent = `${m.api.method} ${m.api.endpoint}`;
    el.apiTables.innerHTML = m.api.dbTables.map((t) => `<span class="state-pill">${t}</span>`).join("");
    el.apiStateFlow.innerHTML = m.api.stateFlow
      .map((st, i) => `${i > 0 ? '<span style="color:var(--ink-muted);">&rarr;</span>' : ""}<span class="state-pill">${st}</span>`)
      .join("");
    el.apiPayload.textContent = m.api.samplePayload;

    switchInspectorTab(preserveTab ? state.activeTab : "visual");
    el.backdrop.classList.add("is-open");
    syncUrlHash();
    renderActiveView();
  }

  function closeInspector() {
    el.backdrop.classList.remove("is-open");
    state.activeNodeId = null;
    syncUrlHash();
    renderActiveView();
  }

  function renderHotspot(num) {
    const m = MODULES[state.activeNodeId];
    if (!m) return;
    state.activeHotspot = num;
    const hs = m.hotspots.find((h) => h.id === num) || m.hotspots[0];

    el.hsNum.textContent = hs.id;
    el.hsTitle.textContent = hs.title;
    el.hsDesc.textContent = hs.desc;
    el.mockupBody.innerHTML = m.render(num);

    el.mockupBody.querySelectorAll("[data-hotspot]").forEach((btn) => {
      btn.addEventListener("click", () => renderHotspot(Number(btn.getAttribute("data-hotspot"))));
    });

    el.hsList.innerHTML = m.hotspots
      .map(
        (h) => `
        <button type="button" class="hotspot-item-btn ${h.id === num ? "is-active" : ""}" data-hs-pick="${h.id}">
          <span class="mono" style="font-weight:700;">${h.id}.</span>
          <span>${h.title}</span>
        </button>`
      )
      .join("");

    el.hsList.querySelectorAll("[data-hs-pick]").forEach((btn) => {
      btn.addEventListener("click", () => renderHotspot(Number(btn.getAttribute("data-hs-pick"))));
    });
  }

  function switchInspectorTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.style.display = panel.id === `tab-${tabName}` ? "block" : "none";
    });
    syncUrlHash();
  }

  /* View Mode & Hash Deep-Link */
  function setViewMode(mode) {
    state.viewMode = mode;
    document.querySelectorAll("[data-view-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-view-mode") === mode);
    });
    el.treeViewRoot.style.display = mode === "tree" ? "block" : "none";
    el.flowchartViewRoot.style.display = mode === "flowchart" ? "block" : "none";
    el.btnToggleFlows.style.display = mode === "tree" ? "inline-flex" : "none";
    el.btnToggleBranches.style.display = mode === "tree" ? "inline-flex" : "none";
    renderActiveView();
    requestAnimationFrame(fitToViewport);
    syncUrlHash();
  }

  function renderActiveView() {
    if (state.viewMode === "tree") renderTree();
    else renderFlowchart();
    renderOutlineView();
  }

  function syncUrlHash() {
    const params = new URLSearchParams();
    params.set("view", state.viewMode);
    if (state.activeNodeId) {
      params.set("node", state.activeNodeId);
      params.set("tab", state.activeTab);
    }
    history.replaceState(null, "", "#" + params.toString());
  }

  function hydrateFromHash() {
    if (!location.hash || location.hash.length < 2) return;
    const params = new URLSearchParams(location.hash.slice(1));
    const view = params.get("view");
    const node = params.get("node");
    const tab = params.get("tab") || "visual";
    if (view === "flowchart" || view === "tree") state.viewMode = view;
    setViewMode(state.viewMode);
    if (node && MODULES[node]) {
      state.activeTab = tab;
      openInspector(node, true);
    }
  }

  /* Export Markdown Spec */
  function exportMarkdownSpec() {
    const lines = [
      "# Spesifikasi Arsitektur & Alur SIMKLINIK (Level Advance)",
      `Total Modul: ${FLOW_ORDER.length}`,
      ""
    ];
    FLOW_ORDER.forEach((id, i) => {
      const m = MODULES[id];
      lines.push(`## ${i + 1}. ${m.title}`);
      lines.push(`- **Route:** \`${m.route}\``);
      lines.push(`- **Path:** ${m.path}`);
      lines.push(`- **Role RBAC:** ${m.roles.join(", ")}`);
      lines.push(`- **Ringkasan:** ${m.summary}`);
      lines.push(`- **Endpoint API:** \`${m.api.method} ${m.api.endpoint}\``);
      lines.push(`- **Tabel DB:** ${m.api.dbTables.join(", ")}`);
      if (m.fr.length) {
        lines.push("- **Functional Requirements:**");
        m.fr.forEach((f) => lines.push(`  - ${f}`));
      }
      if (m.vr.length) {
        lines.push("- **Validasi Input:**");
        m.vr.forEach((v) => lines.push(`  - ${v}`));
      }
      lines.push("");
    });

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SIMKLINIK-Spec-Advance.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* Init */
  function init() {
    renderRoleLens();
    setViewMode("tree");
    setupPanZoom();

    document.querySelectorAll("[data-view-mode]").forEach((btn) => {
      btn.addEventListener("click", () => setViewMode(btn.getAttribute("data-view-mode")));
    });

    el.btnToggleFlows.addEventListener("click", () => {
      state.showDataFlows = !state.showDataFlows;
      el.btnToggleFlows.classList.toggle("is-active", state.showDataFlows);
      drawCrossBranchFlows();
    });

    el.btnToggleBranches.addEventListener("click", () => {
      state.branchesCollapsed = !state.branchesCollapsed;
      el.treeViewRoot.querySelectorAll(".branch-sublist, .nested-sublist").forEach((u) => {
        u.classList.toggle("is-collapsed", state.branchesCollapsed);
      });
      el.treeViewRoot.querySelectorAll(".branch-toggle-btn").forEach((b) => {
        if (b.getAttribute("data-toggle") !== "br-root") {
          b.textContent = state.branchesCollapsed ? "+" : "−";
        }
      });
      el.btnToggleBranches.textContent = state.branchesCollapsed ? "Buka Semua Cabang" : "Tutup Semua Cabang";
      requestAnimationFrame(() => {
        drawCrossBranchFlows();
        updateMinimap();
      });
    });

    el.btnMobileOutline.addEventListener("click", () => {
      document.body.classList.toggle("mobile-outline-active");
      const active = document.body.classList.contains("mobile-outline-active");
      el.btnMobileOutline.classList.toggle("is-active", active);
      el.btnMobileOutline.textContent = active ? "Mode Kanvas" : "Mode Daftar HP";
    });

    el.searchInput.addEventListener("input", updateSearch);
    el.searchClear.addEventListener("click", () => {
      el.searchInput.value = "";
      updateSearch();
      el.searchInput.focus();
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-box")) {
        el.searchResultsPop.classList.remove("is-open");
      }
    });

    document.getElementById("btnStartTour").addEventListener("click", () => openInspector("login"));
    document.getElementById("btnExportSpec").addEventListener("click", exportMarkdownSpec);
    document.getElementById("btnCloseDrawer").addEventListener("click", closeInspector);
    document.getElementById("btnCloseFooter").addEventListener("click", closeInspector);
    el.backdrop.addEventListener("click", (e) => {
      if (e.target === el.backdrop) closeInspector();
    });

    el.btnPrevNode.addEventListener("click", () => openInspector(el.btnPrevNode.getAttribute("data-target"), true));
    el.btnNextNode.addEventListener("click", () => openInspector(el.btnNextNode.getAttribute("data-target"), true));

    document.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchInspectorTab(btn.getAttribute("data-tab")));
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        el.searchInput.focus();
        el.searchInput.select();
        return;
      }
      if (!el.backdrop.classList.contains("is-open")) return;
      if (e.key === "Escape") closeInspector();
      else if (e.key === "ArrowLeft" && !e.target.closest("input, textarea, select")) {
        openInspector(el.btnPrevNode.getAttribute("data-target"), true);
      } else if (e.key === "ArrowRight" && !e.target.closest("input, textarea, select")) {
        openInspector(el.btnNextNode.getAttribute("data-target"), true);
      } else if (["1", "2", "3", "4"].includes(e.key) && !e.target.closest("input, textarea, select") && state.activeTab === "visual") {
        renderHotspot(Number(e.key));
      }
    });

    window.addEventListener("resize", () => {
      if (state.viewMode === "tree") drawCrossBranchFlows();
      else drawSwimlaneEdges();
      updateMinimap();
    });

    hydrateFromHash();
  }

  init();
})();
