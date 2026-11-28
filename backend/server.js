const path = require("path");
const express = require("express");
const cors = require("cors");
const multer = require("multer");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const { pool, seedIfEmpty } = require("./db");
const { analyzeGrievance } = require("./aiTriage");
const { findNearbyDuplicate } = require("./dedup");

const app = express();
const PORT = Number(process.env.PORT || 8000);
const ROOT_DIR = path.resolve(__dirname, "..");

app.use(cors());
app.use(express.json());

// Serve uploaded complaint photos and static frontend files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(ROOT_DIR));

const storage = multer.diskStorage({
  destination: path.join(__dirname, "uploads"),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || ".jpg");
    cb(null, `grievance_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } });

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get("/api/complaints", async (req, res) => {
  try {
    const { status, q } = req.query;
    const [allRows] = await pool.query("SELECT * FROM complaints ORDER BY id DESC");

    const kpis = {
      pending: allRows.filter((r) => r.status === "Pending").length,
      active: allRows.filter((r) => r.status === "Active").length,
      resolved: allRows.filter((r) => r.status === "Resolved").length,
      duplicatesMerged: allRows.reduce((sum, r) => sum + Math.max(0, Number(r.report_count) - 1), 0)
    };

    let filtered = allRows;
    if (status && status !== "All") {
      filtered = filtered.filter((r) => r.status === status);
    }
    if (q && q.trim()) {
      const term = q.trim().toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.ticket_code.toLowerCase().includes(term) ||
          r.category.toLowerCase().includes(term) ||
          r.department.toLowerCase().includes(term) ||
          (r.ward_address || "").toLowerCase().includes(term)
      );
    }

    res.json({ kpis, complaints: filtered });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/complaints/:id/timeline", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM complaints WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: "Complaint not found" });

    const [history] = await pool.query(
      "SELECT * FROM status_history WHERE complaint_id = ? ORDER BY id ASC",
      [req.params.id]
    );

    res.json({ complaint: rows[0], history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/complaints", upload.single("photo"), async (req, res) => {
  try {
    const description = (req.body.description || "").trim();
    const latitude = Number(req.body.latitude);
    const longitude = Number(req.body.longitude);
    const wardAddress = (req.body.ward_address || "").trim() || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    const zoneType = (req.body.zone_type || "Residential Lane").trim();
    const citizenName = (req.body.citizen_name || "Anonymous Citizen").trim();

    if (!description || Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({ error: "Description, latitude, and longitude are required." });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const ai = await analyzeGrievance({
      description,
      zoneType,
      wardAddress,
      imagePath: req.file ? req.file.path : null,
      mimeType: req.file ? req.file.mimetype : null
    });

    const [existing] = await pool.query("SELECT * FROM complaints WHERE status != 'Resolved'");
    const dupMatch = findNearbyDuplicate(existing, ai.category, latitude, longitude, 150);

    if (dupMatch) {
      const master = dupMatch.complaint;
      const newCount = Number(master.report_count) + 1;

      await pool.query("UPDATE complaints SET report_count = ? WHERE id = ?", [newCount, master.id]);
      await pool.query(
        `INSERT INTO complaint_reports (complaint_id, citizen_name, description, image_url, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [master.id, citizenName, description, imageUrl, latitude, longitude]
      );
      await pool.query(
        `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
        [
          master.id,
          "Duplicate Merged",
          `Merged nearby report (${dupMatch.distanceMeters}m away). Total reports: ${newCount}`
        ]
      );

      const [updated] = await pool.query("SELECT * FROM complaints WHERE id = ?", [master.id]);
      return res.status(200).json({
        merged: true,
        distanceMeters: dupMatch.distanceMeters,
        ai,
        complaint: updated[0]
      });
    }

    // Generate unique ticket code
    const [maxRow] = await pool.query("SELECT COALESCE(MAX(id), 418) AS maxId FROM complaints");
    const ticketCode = `#CL-${Number(maxRow[0].maxId) + 419}`;

    const [insertRes] = await pool.query(
      `INSERT INTO complaints
       (ticket_code, description, image_url, latitude, longitude, ward_address, zone_type, category, priority, ai_confidence, department, status, report_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 1)`,
      [
        ticketCode,
        description,
        imageUrl,
        latitude,
        longitude,
        wardAddress,
        zoneType,
        ai.category,
        ai.priority,
        ai.ai_confidence,
        ai.department
      ]
    );

    const newId = insertRes.insertId;
    await pool.query(
      `INSERT INTO complaint_reports (complaint_id, citizen_name, description, image_url, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [newId, citizenName, description, imageUrl, latitude, longitude]
    );
    await pool.query(
      `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
      [newId, "Submitted", `Photo + GPS logged (${ticketCode})`]
    );
    await pool.query(
      `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
      [newId, "AI Verified", `Categorized as ${ai.category} • ${ai.priority} Priority (${ai.source})`]
    );
    await pool.query(
      `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
      [newId, "Assigned", `Auto-routed to ${ai.department} Department`]
    );

    const [created] = await pool.query("SELECT * FROM complaints WHERE id = ?", [newId]);
    res.status(201).json({
      merged: false,
      ai,
      complaint: created[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/complaints/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Active", "Resolved"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value." });
    }

    const [rows] = await pool.query("SELECT * FROM complaints WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: "Complaint not found." });

    await pool.query("UPDATE complaints SET status = ? WHERE id = ?", [status, req.params.id]);

    const stage = status === "Active" ? "In Progress" : status === "Resolved" ? "Resolved" : "Assigned";
    const note =
      status === "Active"
        ? `Field crew dispatched to ${rows[0].ward_address || "site"}`
        : status === "Resolved"
        ? "Issue resolved and verified by municipal officer"
        : `Re-queued for ${rows[0].department} Department`;

    await pool.query(`INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`, [
      req.params.id,
      stage,
      note
    ]);

    const [updated] = await pool.query("SELECT * FROM complaints WHERE id = ?", [req.params.id]);
    res.json({ complaint: updated[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function start() {
  try {
    await pool.query("SELECT 1");
    await seedIfEmpty();
    app.listen(PORT, () => {
      console.log(`CivicLens AI server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MySQL:", err.message);
    process.exit(1);
  }
}

start();
