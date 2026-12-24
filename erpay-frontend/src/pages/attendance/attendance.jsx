
import { useState, useEffect } from "react";
import {
  CalendarCheck,
  Users,
  Clock,
  UserX,
  Search,
  Download
} from "lucide-react";

import "./attendance.css";

const API_URL = "http://localhost:5000/api/attendance";

function Attendance() {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch attendance from MongoDB
  async function fetchAttendance() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch attendance");
      }

      setRecords(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Update attendance status in MongoDB
  async function updateStatus(id, status) {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update attendance");
      }

      setRecords(previous =>
        previous.map(record =>
          record._id === id ? result.data : record
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const presentCount = records.filter(
    r => r.status === "Present"
  ).length;

  const lateCount = records.filter(
    r => r.status === "Late"
  ).length;

  const absentCount = records.filter(
    r => r.status === "Absent"
  ).length;

  const filteredRecords = records.filter(record => {
    const matchesSearch =
      (record.employeeName || "").toLowerCase().includes(search.toLowerCase()) ||
      (record.employeeId || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || record.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Export attendance as CSV
  function exportAttendance() {
    const headings = [
      "Employee ID",
      "Name",
      "Department",
      "Check In",
      "Check Out",
      "Status"
    ];

    const rows = filteredRecords.map(record => [
      record.employeeId,
      record.employeeName,
      record.department,
      record.checkIn || "-",
      record.checkOut || "-",
      record.status
    ]);

    const csv = [headings, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "erpay-attendance.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="attendance-page">

      <div className="attendance-heading">
        <div>
          <h1>Attendance Management</h1>
          <p>Monitor and manage daily employee attendance.</p>
        </div>

        <button className="export-btn" onClick={exportAttendance}>
          <Download size={17} />
          Export CSV
        </button>
      </div>

      <div className="attendance-date">
        <CalendarCheck size={18} />
        <span>
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
          })}
        </span>
      </div>

      {error && (
        <p className="attendance-error">
          {error}
        </p>
      )}

      <div className="attendance-stats">

        <div className="attendance-stat-card">
          <div className="attendance-icon green">
            <Users size={22} />
          </div>
          <div>
            <p>Present</p>
            <h2>{presentCount}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Late</p>
            <h2>{lateCount}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-icon red">
            <UserX size={22} />
          </div>
          <div>
            <p>Absent</p>
            <h2>{absentCount}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-icon blue">
            <CalendarCheck size={22} />
          </div>
          <div>
            <p>Total Records</p>
            <h2>{records.length}</h2>
          </div>
        </div>

      </div>

      <div className="attendance-directory">

        <div className="attendance-toolbar">

          <div className="attendance-search">
            <Search size={18} />
            <input
              placeholder="Search employee..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
            <option value="Half Day">Half Day</option>
          </select>

        </div>

        <div className="attendance-table-wrapper">
          <table className="attendance-table">

            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="attendance-empty">
                    Loading attendance records...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredRecords.map(record => (
                    <tr key={record._id}>
                      <td>{record.employeeId}</td>

                      <td className="attendance-employee-name">
                        {record.employeeName}
                      </td>

                      <td>{record.department || "-"}</td>
                      <td>{record.checkIn || "-"}</td>
                      <td>{record.checkOut || "-"}</td>

                      <td>
                        <span className={`attendance-status ${record.status.toLowerCase().replace(" ", "-")}`}>
                          {record.status}
                        </span>
                      </td>

                      <td>
                        <select
                          className="status-select"
                          value={record.status}
                          onChange={e =>
                            updateStatus(record._id, e.target.value)
                          }
                        >
                          <option value="Present">Present</option>
                          <option value="Late">Late</option>
                          <option value="Absent">Absent</option>
                          <option value="Half Day">Half Day</option>
                        </select>
                      </td>
                    </tr>
                  ))}

                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan="7" className="attendance-empty">
                        No attendance records found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>

          </table>
        </div>

        <p className="attendance-count">
          Showing {filteredRecords.length} of {records.length} records
        </p>

      </div>

    </div>
  );
}

export default Attendance;
