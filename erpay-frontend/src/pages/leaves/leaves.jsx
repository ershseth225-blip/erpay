
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  X
} from "lucide-react";

import "./leave.css";

const LEAVE_API = "http://localhost:5000/api/leaves";
const EMPLOYEE_API = "http://localhost:5000/api/employees";

function Leave() {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    employeeId: "",
    leaveType: "Casual Leave",
    startDate: "",
    endDate: "",
    reason: ""
  });

  async function fetchLeaves() {
    try {
      setLoading(true);

      const response = await fetch(LEAVE_API);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load leaves");
      }

      setLeaves(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchEmployees() {
    try {
      const response = await fetch(EMPLOYEE_API);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load employees");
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
    fetchLeaves();
    fetchEmployees();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function applyLeave(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const employee = employees.find(
        emp => emp.employeeId === form.employeeId
      );

      if (!employee) {
        throw new Error("Please select an employee");
      }

      const response = await fetch(LEAVE_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          employeeId: employee.employeeId,
          employeeName: employee.fullName,
          department: employee.department || "",
          leaveType: form.leaveType,
          startDate: form.startDate,
          endDate: form.endDate,
          reason: form.reason
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to apply leave");
      }

      setLeaves(previous => [result.data, ...previous]);

      setForm({
        employeeId: "",
        leaveType: "Casual Leave",
        startDate: "",
        endDate: "",
        reason: ""
      });

      setShowForm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id, status) {
    try {
      setError("");

      const response = await fetch(`${LEAVE_API}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update leave");
      }

      setLeaves(previous =>
        previous.map(leave =>
          leave._id === id ? result.data : leave
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteLeave(id) {
    if (!window.confirm("Are you sure you want to delete this leave application?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${LEAVE_API}/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete leave");
      }

      setLeaves(previous =>
        previous.filter(leave => leave._id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const pendingCount = leaves.filter(
    leave => leave.status === "Pending"
  ).length;

  const approvedCount = leaves.filter(
    leave => leave.status === "Approved"
  ).length;

  const rejectedCount = leaves.filter(
    leave => leave.status === "Rejected"
  ).length;

  const filteredLeaves = leaves.filter(leave => {
    const employeeName = (leave.employeeName || "").toLowerCase();
    const employeeId = (leave.employeeId || "").toLowerCase();

    const matchesSearch =
      employeeName.includes(search.toLowerCase()) ||
      employeeId.includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || leave.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="leave-page">

      <div className="leave-heading">
        <div>
          <h1>Leave Management</h1>
          <p>Manage employee leave applications and requests.</p>
        </div>

        <button
          className="leave-primary-btn"
          onClick={() => {
            setError("");
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Apply for Leave
        </button>
      </div>

      {error && (
        <div className="leave-error">{error}</div>
      )}

      {showForm && (
        <div className="leave-form-card">

          <div className="leave-form-heading">
            <div>
              <h2>New Leave Application</h2>
              <p>Fill in the employee's leave details.</p>
            </div>

            <button
              className="leave-close-btn"
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={applyLeave}>
            <div className="leave-form-grid">

              <div className="leave-field">
                <label>Employee</label>

                <select
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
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

              <div className="leave-field">
                <label>Leave Type</label>

                <select
                  name="leaveType"
                  value={form.leaveType}
                  onChange={handleChange}
                  required
                >
                  <option>Casual Leave</option>
                  <option>Sick Leave</option>
                  <option>Earned Leave</option>
                </select>
              </div>

              <div className="leave-field">
                <label>Start Date</label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="leave-field">
                <label>End Date</label>

                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  min={form.startDate || undefined}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="leave-field full-width">
                <label>Reason</label>

                <textarea
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Enter reason for leave..."
                  required
                />
              </div>

            </div>

            <div className="leave-form-actions">
              <button
                type="button"
                className="leave-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="leave-primary-btn"
                disabled={saving || employees.length === 0}
              >
                {saving ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="leave-stats">

        <div className="leave-stat-card">
          <div className="leave-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Approved</p>
            <h2>{approvedCount}</h2>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <p>Rejected</p>
            <h2>{rejectedCount}</h2>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon blue">
            <CalendarDays size={22} />
          </div>
          <div>
            <p>Total Applications</p>
            <h2>{leaves.length}</h2>
          </div>
        </div>

      </div>

      <div className="leave-directory">

        <div className="leave-toolbar">

          <div className="leave-search">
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
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

        </div>

        <div className="leave-table-wrapper">
          <table className="leave-table">

            <thead>
              <tr>
                <th>Employee</th>
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="leave-empty">
                    Loading leave applications...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredLeaves.map(leave => (
                    <tr key={leave._id}>

                      <td>
                        <strong>{leave.employeeName}</strong>
                        <small>{leave.employeeId}</small>
                      </td>

                      <td>{leave.leaveType}</td>

                      <td>
                        {new Date(leave.startDate).toLocaleDateString("en-IN")}
                      </td>

                      <td>
                        {new Date(leave.endDate).toLocaleDateString("en-IN")}
                      </td>

                      <td>{leave.reason}</td>

                      <td>
                        <span className={`leave-status ${(leave.status || "").toLowerCase()}`}>
                          {leave.status}
                        </span>
                      </td>

                      <td>
                        <div className="leave-row-actions">

                          {leave.status === "Pending" && (
                            <>
                              <button
                                className="approve-btn"
                                title="Approve"
                                onClick={() => updateStatus(leave._id, "Approved")}
                              >
                                <CheckCircle size={17} />
                              </button>

                              <button
                                className="reject-btn"
                                title="Reject"
                                onClick={() => updateStatus(leave._id, "Rejected")}
                              >
                                <XCircle size={17} />
                              </button>
                            </>
                          )}

                          <button
                            className="delete-leave-btn"
                            title="Delete"
                            onClick={() => deleteLeave(leave._id)}
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}

                  {filteredLeaves.length === 0 && (
                    <tr>
                      <td colSpan="7" className="leave-empty">
                        No leave applications found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>

          </table>
        </div>

        <p className="leave-count">
          Showing {filteredLeaves.length} of {leaves.length} applications
        </p>

      </div>

    </div>
  );
}

export default Leave;
