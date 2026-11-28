const API_BASE = window.location.origin.startsWith("http")
  ? window.location.origin
  : "http://localhost:8000";

const SAMPLE_REPORTS = [
  {
    desc: "Huge waterlogged pothole outside City High School, two-wheelers skidding!",
    lat: 22.5726,
    lng: 88.3639,
    ward: "Ward 14, City High School Road",
    zone: "School / Hospital Zone",
    confidence: "96% CONFIDENCE",
    category: "Road Pothole & Drainage",
    priority: "HIGH",
    priorityReason: "Safety hazard cues ('skidding') + School / Hospital Zone proximity",
    department: "Public Works"
  },
  {
    desc: "Garbage hasn't been picked up for 4 days near Market Square, bad smell.",
    lat: 22.5810,
    lng: 88.3712,
    ward: "Ward 09, Market Square",
    zone: "Market / Commercial Hub",
    confidence: "98% CONFIDENCE",
    category: "Overflowing Garbage",
    priority: "MEDIUM",
    priorityReason: "Multi-day accumulation + Market / Commercial Hub footfall risk",
    department: "Sanitation"
  },
  {
    desc: "3 streetlights not working on Station Road, pitch dark after 7 PM.",
    lat: 22.5642,
    lng: 88.3520,
    ward: "Ward 21, Station Road",
    zone: "Main Transit Corridor",
    confidence: "94% CONFIDENCE",
    category: "Streetlight Failure",
    priority: "HIGH",
    priorityReason: "Nighttime pedestrian & commuter safety risk on Main Transit Corridor",
    department: "Electrical"
  }
];

let tickets = [];
let activeFilter = "All";
let searchQuery = "";
let selectedComplaintId = null;

const navLinks = document.getElementById("navLinks");
const menuToggle = document.getElementById("menuToggle");
const apiStatusPill = document.getElementById("apiStatusPill");
const sampleButtons = document.querySelectorAll("[data-sample]");
const form = document.getElementById("grievanceForm");
const submitBtn = document.getElementById("submitBtn");
const issueDesc = document.getElementById("issueDesc");
const issuePhotoFile = document.getElementById("issuePhotoFile");
const photoPreview = document.getElementById("photoPreview");
const issueLat = document.getElementById("issueLat");
const issueLng = document.getElementById("issueLng");
const issueWard = document.getElementById("issueWard");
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

let intakeMap = null;
let intakeMarker = null;
let dashboardMap = null;
let dashboardMarkersLayer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.remove("show"), 3500);
}

function priorityBadgeClass(priority) {
  if (priority === "CRITICAL") return "badge-red";
  if (priority === "HIGH") return "badge-amber";
  return "badge-cyan";
}

function initMaps() {
  if (typeof L === "undefined") return;

  intakeMap = L.map("intakeMap").setView([22.5726, 88.3639], 13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(intakeMap);

  intakeMarker = L.marker([22.5726, 88.3639]).addTo(intakeMap);
  intakeMap.on("click", (e) => {
    const { lat, lng } = e.latlng;
    issueLat.value = lat.toFixed(6);
    issueLng.value = lng.toFixed(6);
    intakeMarker.setLatLng([lat, lng]);
  });

  dashboardMap = L.map("dashboardMap").setView([22.5726, 88.3639], 13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(dashboardMap);
  dashboardMarkersLayer = L.layerGroup().addTo(dashboardMap);
}

function updateIntakePin(lat, lng) {
  if (!intakeMap || !intakeMarker) return;
  intakeMarker.setLatLng([lat, lng]);
  intakeMap.setView([lat, lng], 14);
}

function renderDashboardMapPins(list) {
  if (!dashboardMap || !dashboardMarkersLayer) return;
  dashboardMarkersLayer.clearLayers();

  list.forEach((t) => {
    const color = t.status === "Resolved" ? "#10b981" : t.status === "Active" ? "#22d3ee" : "#f59e0b";
    const marker = L.circleMarker([Number(t.latitude), Number(t.longitude)], {
      radius: 9,
      color,
      fillColor: color,
      fillOpacity: 0.75,
      weight: 2
    });
    marker.bindPopup(
      `<strong>${t.ticket_code}</strong> (${t.status})<br/>${t.category}<br/>Dept: ${t.department} • Reports: ${t.report_count}x`
    );
    marker.addTo(dashboardMarkersLayer);
  });
}

function renderTriagePreview(data) {
  outConfidence.textContent = data.confidence;
  outCategory.textContent = data.category;
  outPriorityBadge.textContent = data.priority;
  outPriorityBadge.className = `badge ${priorityBadgeClass(data.priority)}`;
  outPriorityReason.textContent = data.priorityReason;
  outDupBadge.textContent = data.dupBadge;
  outDupDetail.textContent = data.dupDetail;
  outDepartment.textContent = `${data.department} Department`;
}

function loadSample(index) {
  const s = SAMPLE_REPORTS[index];
  issueDesc.value = s.desc;
  issueLat.value = s.lat;
  issueLng.value = s.lng;
  issueWard.value = s.ward;
  issueZone.value = s.zone;
  updateIntakePin(s.lat, s.lng);

  sampleButtons.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.sample) === index);
  });

  renderTriagePreview({
    confidence: s.confidence,
    category: s.category,
    priority: s.priority,
    priorityReason: s.priorityReason,
    dupBadge: "READY TO CHECK",
    dupDetail: "Submit to run 150m Haversine geo-duplicate check against MySQL.",
    department: s.department
  });
}

async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    const data = await res.json();
    if (data.ok) {
      apiStatusPill.textContent = "MySQL Connected";
      apiStatusPill.classList.add("online");
      return true;
    }
  } catch (_err) {
    // Fallback handled below
  }
  apiStatusPill.textContent = "Backend Offline";
  apiStatusPill.classList.remove("online");
  return false;
}

async function fetchComplaints() {
  try {
    const params = new URLSearchParams();
    if (activeFilter !== "All") params.set("status", activeFilter);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    const res = await fetch(`${API_BASE}/api/complaints?${params.toString()}`);
    if (!res.ok) throw new Error("Failed to load complaints");
    const data = await res.json();

    tickets = data.complaints || [];
    document.getElementById("kpiPending").textContent = data.kpis.pending;
    document.getElementById("kpiActive").textContent = data.kpis.active;
    document.getElementById("kpiResolved").textContent = data.kpis.resolved;
    document.getElementById("kpiDuplicates").textContent = data.kpis.duplicatesMerged;

    renderTable();
    renderDashboardMapPins(tickets);
    renderTrackerOptions();

    if (!selectedComplaintId && tickets.length > 0) {
      selectedComplaintId = tickets[0].id;
    }
    if (selectedComplaintId) {
      await fetchTimeline(selectedComplaintId);
    }
  } catch (err) {
    console.error(err);
    ticketTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--amber);">Start the Node.js backend (<code>node backend/server.js</code>) to load live MySQL data.</td></tr>`;
  }
}

function renderTable() {
  ticketTableBody.innerHTML = "";
  if (tickets.length === 0) {
    ticketTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--slate);">No tickets match the current filter.</td></tr>`;
    return;
  }

  tickets.forEach((ticket) => {
    const row = document.createElement("tr");
    const statusColor =
      ticket.status === "Resolved"
        ? "var(--emerald)"
        : ticket.status === "Active"
        ? "var(--cyan-bright)"
        : "var(--amber)";

    const nextStatus = ticket.status === "Pending" ? "Active" : "Resolved";
    const nextLabel =
      ticket.status === "Pending"
        ? "Start Work"
        : ticket.status === "Active"
        ? "Mark Resolved"
        : "Completed";

    row.innerHTML = `
      <td><strong>${ticket.ticket_code}</strong></td>
      <td>${ticket.category}</td>
      <td><span class="badge ${priorityBadgeClass(ticket.priority)}">${ticket.priority}</span></td>
      <td>${ticket.department}</td>
      <td>${ticket.report_count}x</td>
      <td style="color: ${statusColor}; font-weight: 700;">${ticket.status}</td>
      <td style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button type="button" class="btn btn-secondary btn-sm" data-track="${ticket.id}">Track</button>
        <button type="button" class="btn btn-primary btn-sm" data-advance="${ticket.id}" data-next="${nextStatus}" ${
          ticket.status === "Resolved" ? "disabled style='opacity:0.5;cursor:not-allowed;'" : ""
        }>${nextLabel}</button>
      </td>
    `;
    ticketTableBody.appendChild(row);
  });
}

function renderTrackerOptions() {
  trackerSelect.innerHTML = "";
  tickets.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = `${t.ticket_code} — ${t.category} (${t.status})`;
    if (Number(t.id) === Number(selectedComplaintId)) opt.selected = true;
    trackerSelect.appendChild(opt);
  });
}

async function fetchTimeline(complaintId) {
  try {
    const res = await fetch(`${API_BASE}/api/complaints/${complaintId}/timeline`);
    if (!res.ok) return;
    const { complaint, history } = await res.json();

    document.getElementById("trackSummary").textContent = `${complaint.ticket_code}: ${complaint.description}`;
    document.getElementById("trackLocation").textContent =
      complaint.ward_address || `${complaint.latitude}, ${complaint.longitude}`;
    document.getElementById("trackDept").textContent = `${complaint.department} Department (${complaint.report_count}x reports)`;

    const timelineEl = document.getElementById("trackerTimeline");
    timelineEl.innerHTML = history
      .map((item, idx) => {
        const isLast = idx === history.length - 1;
        const stateClass = complaint.status === "Resolved" || !isLast ? "done" : "active";
        return `
          <div class="tl-item ${stateClass}">
            <div class="tl-dot"></div>
            <div>
              <strong>${item.stage}</strong>
              <div class="tl-desc">${item.note || ""}</div>
            </div>
          </div>`;
      })
      .join("");
  } catch (err) {
    console.error(err);
  }
}

menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

sampleButtons.forEach((btn) => {
  btn.addEventListener("click", () => loadSample(Number(btn.dataset.sample)));
});

issuePhotoFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) {
    photoPreview.classList.remove("visible");
    return;
  }
  photoPreview.src = URL.createObjectURL(file);
  photoPreview.classList.add("visible");
});

gpsDetectBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        issueLat.value = lat.toFixed(6);
        issueLng.value = lng.toFixed(6);
        updateIntakePin(lat, lng);
        showToast("Live GPS coordinates captured.");
      },
      () => {
        const lat = 22.5745;
        const lng = 88.3660;
        issueLat.value = lat;
        issueLng.value = lng;
        updateIntakePin(lat, lng);
        showToast("Location permission denied; used demo city coordinates.");
      }
    );
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = "Analyzing with AI...";

  try {
    const formData = new FormData();
    formData.append("description", issueDesc.value.trim());
    formData.append("latitude", issueLat.value);
    formData.append("longitude", issueLng.value);
    formData.append("ward_address", issueWard.value.trim());
    formData.append("zone_type", issueZone.value);
    if (issuePhotoFile.files[0]) {
      formData.append("photo", issuePhotoFile.files[0]);
    }

    const res = await fetch(`${API_BASE}/api/complaints`, {
      method: "POST",
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Submission failed");

    renderTriagePreview({
      confidence: `${Math.round((data.ai.ai_confidence || 0.92) * 100)}% CONFIDENCE`,
      category: data.ai.category,
      priority: data.ai.priority,
      priorityReason: data.ai.reason,
      dupBadge: data.merged ? "DUPLICATE MERGED" : "UNIQUE INCIDENT",
      dupDetail: data.merged
        ? `Matched active ticket ${data.complaint.ticket_code} (${data.distanceMeters}m away) → Total reports: ${data.complaint.report_count}x`
        : `No active duplicates within 150m → Created Master Ticket ${data.complaint.ticket_code}`,
      department: data.ai.department
    });

    selectedComplaintId = data.complaint.id;
    await fetchComplaints();

    showToast(
      data.merged
        ? `Merged into ${data.complaint.ticket_code} (${data.complaint.report_count}x reports)!`
        : `Saved ${data.complaint.ticket_code} to MySQL & routed to ${data.complaint.department}!`
    );
  } catch (err) {
    showToast(`Error: ${err.message}`);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Run AI Triage & Submit";
  }
});

statusFilterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    statusFilterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    fetchComplaints();
  });
});

searchTickets.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  fetchComplaints();
});

ticketTableBody.addEventListener("click", async (e) => {
  const trackBtn = e.target.closest("[data-track]");
  if (trackBtn) {
    selectedComplaintId = Number(trackBtn.dataset.track);
    trackerSelect.value = selectedComplaintId;
    await fetchTimeline(selectedComplaintId);
    document.getElementById("tracker").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const advanceBtn = e.target.closest("[data-advance]");
  if (advanceBtn) {
    const id = advanceBtn.dataset.advance;
    const nextStatus = advanceBtn.dataset.next;
    try {
      const res = await fetch(`${API_BASE}/api/complaints/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      selectedComplaintId = Number(id);
      await fetchComplaints();
      showToast(`${data.complaint.ticket_code} updated to ${nextStatus}.`);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    }
  }
});

trackerSelect.addEventListener("change", (e) => {
  selectedComplaintId = Number(e.target.value);
  fetchTimeline(selectedComplaintId);
});

(async function init() {
  initMaps();
  loadSample(0);
  await checkHealth();
  await fetchComplaints();
})();
