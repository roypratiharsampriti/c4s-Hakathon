const SAMPLE_REPORTS = [
  {
    desc: "Huge waterlogged pothole outside City High School, two-wheelers skidding!",
    photo: "flooded_pothole_school_road.jpg",
    location: "22.5726° N, 88.3639° E • Ward 14",
    zone: "School / Hospital Zone",
    confidence: "96% CONFIDENCE",
    category: "Primary: Damaged Road (Pothole) • Secondary: Drainage / Waterlogging",
    priority: "HIGH",
    priorityReason: "Safety hazard cues ('skidding') + image damage + School / Hospital Zone proximity",
    dupBadge: "4 MATCHES MERGED",
    dupDetail: "Found 4 similar reports within 120m radius (last 24h) → Linked to Master Ticket #CL-409",
    department: "Public Works Dept (Roads) + Storm Water Drainage"
  },
  {
    desc: "Garbage hasn't been picked up for 4 days near Market Square, bad smell.",
    photo: "overflowing_waste_market_sq.jpg",
    location: "22.5810° N, 88.3712° E • Ward 09",
    zone: "Market / Commercial Hub",
    confidence: "98% CONFIDENCE",
    category: "Primary: Overflowing Garbage / Solid Waste Management",
    priority: "MEDIUM",
    priorityReason: "Multi-day accumulation + Market / Commercial Hub footfall & sanitation risk",
    dupBadge: "2 MATCHES MERGED",
    dupDetail: "Clustered with 2 nearby reports within 80m → Linked to Master Ticket #CL-412",
    department: "Municipal Sanitation & Solid Waste Dept"
  },
  {
    desc: "3 streetlights not working on Station Road, pitch dark after 7 PM.",
    photo: "unlit_streetpole_station_rd.jpg",
    location: "22.5642° N, 88.3520° E • Ward 21",
    zone: "Main Transit Corridor",
    confidence: "94% CONFIDENCE",
    category: "Primary: Streetlight Failure / Public Lighting",
    priority: "HIGH",
    priorityReason: "Nighttime pedestrian & commuter safety risk on Main Transit Corridor",
    dupBadge: "UNIQUE INCIDENT",
    dupDetail: "No active duplicates within 150m radius → Ready for new ticket creation",
    department: "Municipal Electrical & Street Lighting Dept"
  }
];

let tickets = [
  {
    id: "#CL-409",
    category: "Road Pothole & Drainage",
    desc: "Huge waterlogged pothole outside City High School, two-wheelers skidding.",
    location: "22.5726° N, 88.3639° E • Ward 14",
    priority: "HIGH",
    department: "Public Works",
    reports: 5,
    status: "Active"
  },
  {
    id: "#CL-412",
    category: "Overflowing Garbage",
    desc: "Garbage bin overflowing for 4 days near Market Square.",
    location: "22.5810° N, 88.3712° E • Ward 09",
    priority: "MEDIUM",
    department: "Sanitation",
    reports: 3,
    status: "Pending"
  },
  {
    id: "#CL-398",
    category: "Streetlight Failure",
    desc: "3 streetlights unlit along Station Road transit corridor.",
    location: "22.5642° N, 88.3520° E • Ward 21",
    priority: "HIGH",
    department: "Electrical",
    reports: 1,
    status: "Resolved"
  },
  {
    id: "#CL-415",
    category: "Water Pipe Leak",
    desc: "Burst main water pipeline flooding residential junction.",
    location: "22.5691° N, 88.3595° E • Ward 11",
    priority: "CRITICAL",
    department: "Water Supply",
    reports: 7,
    status: "Active"
  }
];

let activeFilter = "All";
let searchQuery = "";
let selectedTicketId = "#CL-409";
let nextTicketNumber = 419;

const navLinks = document.getElementById("navLinks");
const menuToggle = document.getElementById("menuToggle");
const sampleButtons = document.querySelectorAll("[data-sample]");
const form = document.getElementById("grievanceForm");
const issueDesc = document.getElementById("issueDesc");
const issuePhoto = document.getElementById("issuePhoto");
const issueLocation = document.getElementById("issueLocation");
const issueZone = document.getElementById("issueZone");
const gpsDetectBtn = document.getElementById("gpsDetectBtn");

const outConfidence = document.getElementById("outConfidence");
const outCategory = document.getElementById("outCategory");
const outPriorityBadge = document.getElementById("outPriorityBadge");
const outPriorityReason = document.getElementById("outPriorityReason");
const outDupBadge = document.getElementById("outDupBadge");
const outDupDetail = document.getElementById("outDupDetail");
const outDepartment = document.getElementById("outDepartment");

const ticketTableBody = document.getElementById("ticketTableBody");
const searchTickets = document.getElementById("searchTickets");
const statusFilterButtons = document.querySelectorAll("#statusFilters [data-filter]");
const trackerSelect = document.getElementById("trackerSelect");
const toastEl = document.getElementById("toast");

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.remove("show"), 3200);
}

function classifyComplaint(desc, zone) {
  const text = desc.toLowerCase();

  let category = "Civic Infrastructure & General Maintenance";
  let shortCat = "General Civic Issue";
  let department = "Municipal General Administration";
  let confidence = "91% CONFIDENCE";

  if (/pothole|road|asphalt|crack|drain|waterlog/.test(text)) {
    category = "Primary: Damaged Road (Pothole) • Secondary: Drainage / Waterlogging";
    shortCat = "Road Pothole & Drainage";
    department = "Public Works";
    confidence = "96% CONFIDENCE";
  } else if (/garbage|trash|waste|dump|bin|smell|sanitation/.test(text)) {
    category = "Primary: Overflowing Garbage / Solid Waste Management";
    shortCat = "Overflowing Garbage";
    department = "Sanitation";
    confidence = "97% CONFIDENCE";
  } else if (/light|lamp|dark|pole|electric|wire/.test(text)) {
    category = "Primary: Streetlight Failure / Public Lighting";
    shortCat = "Streetlight Failure";
    department = "Electrical";
    confidence = "94% CONFIDENCE";
  } else if (/water|pipe|leak|burst|sewage/.test(text)) {
    category = "Primary: Water Supply / Pipeline Leakage";
    shortCat = "Water Pipe Leak";
    department = "Water Supply";
    confidence = "95% CONFIDENCE";
  }

  let priority = "MEDIUM";
  if (/burst|live wire|collapse|accident|flood|critical|danger|school/.test(text) || zone === "School / Hospital Zone") {
    priority = /burst|live wire|collapse|critical/.test(text) ? "CRITICAL" : "HIGH";
  } else if (/skid|dark|blocked|overflow/.test(text) || zone === "Main Transit Corridor") {
    priority = "HIGH";
  }

  const priorityReason = `Assessed from severity cues in description + ${zone} sensitivity`;
  return { category, shortCat, department, confidence, priority, priorityReason };
}

function priorityBadgeClass(priority) {
  if (priority === "CRITICAL") return "badge-red";
  if (priority === "HIGH") return "badge-amber";
  return "badge-cyan";
}

function renderTriagePreview(result) {
  outConfidence.textContent = result.confidence;
  outCategory.textContent = result.category;
  outPriorityBadge.textContent = result.priority;
  outPriorityBadge.className = `badge ${priorityBadgeClass(result.priority)}`;
  outPriorityReason.textContent = result.priorityReason;
  outDupBadge.textContent = result.dupBadge;
  outDupDetail.textContent = result.dupDetail;
  outDepartment.textContent = result.department;
}

function loadSample(index) {
  const sample = SAMPLE_REPORTS[index];
  issueDesc.value = sample.desc;
  issuePhoto.value = sample.photo;
  issueLocation.value = sample.location;
  issueZone.value = sample.zone;

  sampleButtons.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.sample) === index);
  });

  renderTriagePreview({
    confidence: sample.confidence,
    category: sample.category,
    priority: sample.priority,
    priorityReason: sample.priorityReason,
    dupBadge: sample.dupBadge,
    dupDetail: sample.dupDetail,
    department: sample.department
  });
}

function updateKPIs() {
  const pending = tickets.filter((t) => t.status === "Pending").length;
  const active = tickets.filter((t) => t.status === "Active").length;
  const resolved = tickets.filter((t) => t.status === "Resolved").length;
  const duplicatesMerged = tickets.reduce((sum, t) => sum + Math.max(0, t.reports - 1), 0);

  document.getElementById("kpiPending").textContent = pending;
  document.getElementById("kpiActive").textContent = active;
  document.getElementById("kpiResolved").textContent = resolved;
  document.getElementById("kpiDuplicates").textContent = duplicatesMerged;
}

function renderTable() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = tickets.filter((t) => {
    const matchesStatus = activeFilter === "All" || t.status === activeFilter;
    const matchesQuery =
      !q ||
      t.id.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.department.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  ticketTableBody.innerHTML = "";
  if (filtered.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="7" style="text-align:center; color: var(--slate);">No tickets match the current filter.</td>`;
    ticketTableBody.appendChild(row);
    return;
  }

  filtered.forEach((ticket) => {
    const row = document.createElement("tr");
    const statusColor =
      ticket.status === "Resolved"
        ? "var(--emerald)"
        : ticket.status === "Active"
        ? "var(--cyan-bright)"
        : "var(--amber)";

    const nextLabel =
      ticket.status === "Pending"
        ? "Start Work"
        : ticket.status === "Active"
        ? "Mark Resolved"
        : "Completed";

    row.innerHTML = `
      <td><strong>${ticket.id}</strong></td>
      <td>${ticket.category}</td>
      <td><span class="badge ${priorityBadgeClass(ticket.priority)}">${ticket.priority}</span></td>
      <td>${ticket.department}</td>
      <td>${ticket.reports}x</td>
      <td style="color: ${statusColor}; font-weight: 700;">${ticket.status}</td>
      <td style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button type="button" class="btn btn-secondary btn-sm" data-track="${ticket.id}">Track</button>
        <button type="button" class="btn btn-primary btn-sm" data-advance="${ticket.id}" ${
          ticket.status === "Resolved" ? "disabled style='opacity:0.5;cursor:not-allowed;'" : ""
        }>${nextLabel}</button>
      </td>
    `;
    ticketTableBody.appendChild(row);
  });
}

function renderTrackerOptions() {
  trackerSelect.innerHTML = "";
  tickets.forEach((ticket) => {
    const opt = document.createElement("option");
    opt.value = ticket.id;
    opt.textContent = `${ticket.id} — ${ticket.category} (${ticket.status})`;
    if (ticket.id === selectedTicketId) opt.selected = true;
    trackerSelect.appendChild(opt);
  });
}

function renderTracker() {
  const ticket = tickets.find((t) => t.id === selectedTicketId) || tickets[0];
  if (!ticket) return;

  selectedTicketId = ticket.id;
  document.getElementById("trackSummary").textContent = `${ticket.id}: ${ticket.desc}`;
  document.getElementById("trackLocation").textContent = ticket.location;
  document.getElementById("trackDept").textContent = `${ticket.department} Department`;

  const steps = [
    {
      title: "Submitted & AI Verified",
      desc: `Photo + GPS logged (${ticket.id})`,
      state: "done"
    },
    {
      title: "Clustered & Prioritized",
      desc: `${ticket.reports} report(s) consolidated • ${ticket.priority} Priority`,
      state: "done"
    },
    {
      title: `Assigned to ${ticket.department}`,
      desc: "Department routing confirmed by AI engine",
      state: ticket.status === "Pending" ? "active" : "done"
    },
    {
      title: "Field Work In Progress",
      desc: ticket.status === "Pending" ? "Awaiting crew dispatch" : "Repair crew dispatched on site",
      state: ticket.status === "Active" ? "active" : ticket.status === "Resolved" ? "done" : ""
    },
    {
      title: "Resolved & Proof Uploaded",
      desc: ticket.status === "Resolved" ? "Resolution verified and closed" : "Pending final verification",
      state: ticket.status === "Resolved" ? "done" : ""
    }
  ];

  const timelineEl = document.getElementById("trackerTimeline");
  timelineEl.innerHTML = steps
    .map(
      (step) => `
      <div class="tl-item ${step.state}">
        <div class="tl-dot"></div>
        <div>
          <strong>${step.title}</strong>
          <div class="tl-desc">${step.desc}</div>
        </div>
      </div>`
    )
    .join("");
}

function refreshAll() {
  updateKPIs();
  renderTable();
  renderTrackerOptions();
  renderTracker();
}

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

sampleButtons.forEach((btn) => {
  btn.addEventListener("click", () => loadSample(Number(btn.dataset.sample)));
});

gpsDetectBtn.addEventListener("click", () => {
  const coords = [
    "22.5745° N, 88.3660° E • Ward 12",
    "22.5688° N, 88.3541° E • Ward 16",
    "22.5792° N, 88.3740° E • Ward 07"
  ];
  issueLocation.value = coords[Math.floor(Math.random() * coords.length)];
  showToast("GPS coordinates auto-captured.");
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const desc = issueDesc.value.trim();
  const location = issueLocation.value.trim();
  const zone = issueZone.value;
  if (!desc || !location) return;

  const ai = classifyComplaint(desc, zone);
  const existing = tickets.find(
    (t) => t.status !== "Resolved" && t.category === ai.shortCat && t.location.split("•")[1]?.trim() === location.split("•")[1]?.trim()
  );

  if (existing) {
    existing.reports += 1;
    selectedTicketId = existing.id;
    renderTriagePreview({
      confidence: ai.confidence,
      category: ai.category,
      priority: ai.priority,
      priorityReason: ai.priorityReason,
      dupBadge: "DUPLICATE MERGED",
      dupDetail: `Matched active report in same ward → Merged into Master Ticket ${existing.id} (${existing.reports}x)`,
      department: `${ai.department} Department`
    });
    showToast(`Merged into existing ticket ${existing.id} (${existing.reports} reports).`);
  } else {
    const newId = `#CL-${nextTicketNumber++}`;
    tickets.unshift({
      id: newId,
      category: ai.shortCat,
      desc,
      location,
      priority: ai.priority,
      department: ai.department,
      reports: 1,
      status: "Pending"
    });
    selectedTicketId = newId;
    renderTriagePreview({
      confidence: ai.confidence,
      category: ai.category,
      priority: ai.priority,
      priorityReason: ai.priorityReason,
      dupBadge: "UNIQUE INCIDENT",
      dupDetail: `No active duplicates within 150m radius → Created Master Ticket ${newId}`,
      department: `${ai.department} Department`
    });
    showToast(`Created new ticket ${newId} and routed to ${ai.department}.`);
  }

  refreshAll();
});

statusFilterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    statusFilterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    renderTable();
  });
});

searchTickets.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderTable();
});

ticketTableBody.addEventListener("click", (e) => {
  const trackBtn = e.target.closest("[data-track]");
  if (trackBtn) {
    selectedTicketId = trackBtn.dataset.track;
    renderTrackerOptions();
    renderTracker();
    document.getElementById("tracker").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const advanceBtn = e.target.closest("[data-advance]");
  if (advanceBtn) {
    const ticket = tickets.find((t) => t.id === advanceBtn.dataset.advance);
    if (!ticket) return;
    if (ticket.status === "Pending") ticket.status = "Active";
    else if (ticket.status === "Active") ticket.status = "Resolved";
    selectedTicketId = ticket.id;
    refreshAll();
    showToast(`${ticket.id} updated to ${ticket.status}.`);
  }
});

trackerSelect.addEventListener("change", (e) => {
  selectedTicketId = e.target.value;
  renderTracker();
});

loadSample(0);
refreshAll();
