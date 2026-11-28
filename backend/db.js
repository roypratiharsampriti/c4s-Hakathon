const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "civiclens_ai",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * Seeds initial demo grievances if the complaints table is empty.
 */
async function seedIfEmpty() {
  const [rows] = await pool.query("SELECT COUNT(*) AS count FROM complaints");
  if (rows[0].count > 0) return;

  const initialTickets = [
    {
      ticket_code: "#CL-409",
      description: "Huge waterlogged pothole outside City High School, two-wheelers skidding!",
      image_url: null,
      latitude: 22.5726,
      longitude: 88.3639,
      ward_address: "Ward 14, City High School Road",
      zone_type: "School / Hospital Zone",
      category: "Road Pothole & Drainage",
      priority: "HIGH",
      ai_confidence: 0.96,
      department: "Public Works",
      status: "Active",
      report_count: 5
    },
    {
      ticket_code: "#CL-412",
      description: "Garbage hasn't been picked up for 4 days near Market Square, bad smell.",
      image_url: null,
      latitude: 22.5810,
      longitude: 88.3712,
      ward_address: "Ward 09, Market Square",
      zone_type: "Market / Commercial Hub",
      category: "Overflowing Garbage",
      priority: "MEDIUM",
      ai_confidence: 0.98,
      department: "Sanitation",
      status: "Pending",
      report_count: 3
    },
    {
      ticket_code: "#CL-398",
      description: "3 streetlights not working on Station Road, pitch dark after 7 PM.",
      image_url: null,
      latitude: 22.5642,
      longitude: 88.3520,
      ward_address: "Ward 21, Station Road",
      zone_type: "Main Transit Corridor",
      category: "Streetlight Failure",
      priority: "HIGH",
      ai_confidence: 0.94,
      department: "Electrical",
      status: "Resolved",
      report_count: 1
    },
    {
      ticket_code: "#CL-415",
      description: "Burst main water pipeline flooding residential junction.",
      image_url: null,
      latitude: 22.5691,
      longitude: 88.3595,
      ward_address: "Ward 11, Park Junction",
      zone_type: "Residential Lane",
      category: "Water Pipe Leak",
      priority: "CRITICAL",
      ai_confidence: 0.97,
      department: "Water Supply",
      status: "Active",
      report_count: 7
    }
  ];

  for (const t of initialTickets) {
    const [result] = await pool.query(
      `INSERT INTO complaints
       (ticket_code, description, image_url, latitude, longitude, ward_address, zone_type, category, priority, ai_confidence, department, status, report_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        t.ticket_code,
        t.description,
        t.image_url,
        t.latitude,
        t.longitude,
        t.ward_address,
        t.zone_type,
        t.category,
        t.priority,
        t.ai_confidence,
        t.department,
        t.status,
        t.report_count
      ]
    );

    const complaintId = result.insertId;
    await pool.query(
      `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
      [complaintId, "Submitted", `Photo + GPS logged (${t.ticket_code})`]
    );
    await pool.query(
      `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
      [complaintId, "AI Verified", `Categorized as ${t.category} • ${t.priority} Priority`]
    );
    await pool.query(
      `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
      [complaintId, "Assigned", `Auto-routed to ${t.department} Department`]
    );

    if (t.status === "Active" || t.status === "Resolved") {
      await pool.query(
        `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
        [complaintId, "In Progress", `Field crew dispatched to ${t.ward_address}`]
      );
    }
    if (t.status === "Resolved") {
      await pool.query(
        `INSERT INTO status_history (complaint_id, stage, note) VALUES (?, ?, ?)`,
        [complaintId, "Resolved", "Issue resolved and verified by municipal officer"]
      );
    }
  }
}

module.exports = { pool, seedIfEmpty };
