
import { useState, useEffect } from "react";

import {
  CalendarCheck,
  Users,
  Clock,
  UserX,
  Search,
  Download,
  Plus,
  X
} from "lucide-react";

import "./attendance.css";

const API_URL = "http://localhost:5000/api/attendance";
const EMPLOYEE_API = "http://localhost:5000/api/employees";

// Get today's date in local timezone
function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Attendance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    employeeId: "",
    date: getToday(),
    checkIn: "",
    checkOut: "",
    status: "Present"
  });

  // Fetch attendance records
  async function fetchAttendance() {
    try {
      setLoading(true);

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

  // Fetch employees from MongoDB
  async function fetchEmployees() {
    try {
      const response = await fetch(EMPLOYEE_API);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch employees");
      }

      setEmployees(
        (result.data || []).filter(
          employee => employee.status === "Active"
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    fetchAttendance();
    fetchEmployees();
  }, []);

  // Handle form input changes
  function handleFormChange(e) {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  // Save attendance to MongoDB
  async function saveAttendance(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const employee = employees.find(
        emp => emp.employeeId === form.employeeId
      );

      if (!employee) {
        throw new Error("Please select a valid employee");
      }

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          employeeId: employee.employeeId,
          employeeName: employee.fullName,
          department: employee.department || "",
          date: form.date,
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          status: form.status
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save attendance");
      }

      setRecords(previous => [result.data, ...previous]);

      setForm({
        employeeId: "",
        date: getToday(),
        checkIn: "",
        checkOut: "",
        status: "Present"
      });

      setShowForm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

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
        throw new Error(result.message || "Failed to update status");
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

  // Statistics
  const presentCount = records.filter(
    record => record.status === "Present"
  ).length;

  const lateCount = records.filter(
    record => record.status === "Late"
  ).length;

  const absentCount = records.filter(
    record => record.status === "Absent"
  ).length;

  // Search and filter
  const filteredRecords = records.filter(record => {
    const matchesSearch =
      (record.employeeName || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (record.employeeId || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || record.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Export CSV
  function exportAttendance() {
    const headings = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Date",
      "Check In",
      "Check Out",
      "Status"
    ];

    const rows = filteredRecords.map(record => [
      record.employeeId,
      record.employeeName,
      record.department,
      new Date(record.date).toLocaleDateString("en-IN"),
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

      {/* Heading */}
      <div className="attendance-heading">
        <div>
          <h1>Attendance Management</h1>
          <p>Monitor and manage daily employee attendance.</p>
        </div>

        <div className="attendance-actions">
          <button
            className="export-btn"
            onClick={exportAttendance}
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            className="mark-attendance-btn"
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            Mark Attendance
          </button>
        </div>
      </div>

      {/* Date */}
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

      {/* Error */}
      {error && (
        <div className="attendance-error">
          {error}
        </div>
      )}

      {/* Attendance Form */}
      {showForm && (
        <div className="attendance-form-card">

          <div className="attendance-form-heading">
            <div>
              <h2>Mark Employee Attendance</h2>
              <p>Enter the employee's attendance details.</p>
            </div>

            <button
              type="button"
              className="close-form-btn"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={saveAttendance}>

            <div className="attendance-form-grid">

              <div className="attendance-field">
                <label>Employee</label>

                <select
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select Employee</option>

                  {employees.map(employee => (
                    <option
                      key={employee._id}
                      value={employee.employeeId}
                    >
                      {employee.fullName} ({employee.employeeId})
                    </option>
                  ))}
                </select>

                {employees.length === 0 && (
                  <small>No active employees found.</small>
                )}
              </div>

              <div className="attendance-field">
                <label>Date</label>

                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="attendance-field">
                <label>Check In</label>

                <input
                  type="time"
                  name="checkIn"
                  value={form.checkIn}
                  onChange={handleFormChange}
                />
              </div>

              <div className="attendance-field">
                <label>Check Out</label>

                <input
                  type="time"
                  name="checkOut"
                  value={form.checkOut}
                  onChange={handleFormChange}
                />
              </div>

              <div className="attendance-field">
                <label>Status</label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleFormChange}
                  required
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Absent">Absent</option>
                  <option value="Half Day">Half Day</option>
                </select>
              </div>

            </div>

            <div className="attendance-form-buttons">
              <button
                type="button"
                className="cancel-attendance-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="mark-attendance-btn"
                disabled={saving || employees.length === 0}
              >
                {saving ? "Saving..." : "Save Attendance"}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Statistics */}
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

      {/* Attendance Directory */}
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

        {/* Table */}
        <div className="attendance-table-wrapper">

          <table className="attendance-table">

            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="8" className="attendance-empty">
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

                      <td>
                        {new Date(record.date).toLocaleDateString("en-IN")}
                      </td>

                      <td>{record.checkIn || "-"}</td>

                      <td>{record.checkOut || "-"}</td>

                      <td>
                        <span
                          className={`attendance-status ${record.status.toLowerCase().replace(" ", "-")}`}
                        >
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
                      <td colSpan="8" className="attendance-empty">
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
