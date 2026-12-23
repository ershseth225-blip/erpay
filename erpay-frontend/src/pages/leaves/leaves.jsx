
import { useState } from "react";
import {
  CalendarDays,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Check,
  X,
} from "lucide-react";
import "./leaves.css";

const initialRequests = [
  {
    id: 1,
    employee: "Aarav Sharma",
    empId: "EMP001",
    department: "Engineering",
    type: "Casual Leave",
    from: "2026-12-26",
    to: "2026-12-27",
    days: 2,
    reason: "Personal work",
    status: "Pending",
  },
  {
    id: 2,
    employee: "Priya Verma",
    empId: "EMP002",
    department: "HR",
    type: "Sick Leave",
    from: "2026-12-20",
    to: "2026-12-21",
    days: 2,
    reason: "Not feeling well",
    status: "Approved",
  },
  {
    id: 3,
    employee: "Rahul Mehta",
    empId: "EMP003",
    department: "Finance",
    type: "Earned Leave",
    from: "2026-12-28",
    to: "2026-12-30",
    days: 3,
    reason: "Family function",
    status: "Pending",
  },
  {
    id: 4,
    employee: "Ananya Singh",
    empId: "EMP004",
    department: "Marketing",
    type: "Casual Leave",
    from: "2026-12-18",
    to: "2026-12-18",
    days: 1,
    reason: "Personal work",
    status: "Rejected",
  },
  {
    id: 5,
    employee: "Kabir Malhotra",
    empId: "EMP005",
    department: "Engineering",
    type: "Sick Leave",
    from: "2026-12-29",
    to: "2026-12-29",
    days: 1,
    reason: "Medical appointment",
    status: "Pending",
  },
];

function Leaves() {
  const [requests, setRequests] = useState(initialRequests);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const pending = requests.filter((r) => r.status === "Pending").length;
  const approved = requests.filter((r) => r.status === "Approved").length;
  const rejected = requests.filter((r) => r.status === "Rejected").length;

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.employee.toLowerCase().includes(search.toLowerCase()) ||
      r.empId.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || r.status === filter;

    return matchesSearch && matchesFilter;
  });

  const updateStatus = (id, status) => {
    setRequests((previous) =>
      previous.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  return (
    <div className="leaves-page">
      <div className="leaves-header">
        <div>
          <h1>Leave Management</h1>
          <p>Manage and review employee leave requests.</p>
        </div>
        <div className="leave-header-icon">
          <CalendarDays size={23} />
        </div>
      </div>

      <div className="leave-stats">
        <div className="leave-stat-card">
          <div className="leave-stat-icon total-icon"><CalendarDays /></div>
          <div><p>Total Requests</p><h2>{requests.length}</h2></div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon pending-icon"><Clock /></div>
          <div><p>Pending</p><h2>{pending}</h2></div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon approved-icon"><CheckCircle /></div>
          <div><p>Approved</p><h2>{approved}</h2></div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-icon rejected-icon"><XCircle /></div>
          <div><p>Rejected</p><h2>{rejected}</h2></div>
        </div>
      </div>

      <div className="leave-table-card">
        <div className="leave-table-heading">
          <div>
            <h2>Leave Requests</h2>
            <p>Review employee applications below.</p>
          </div>
        </div>

        <div className="leave-toolbar">
          <div className="leave-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search employee or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Requests</option>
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
                <th>Duration</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="leave-employee">
                      <strong>{r.employee}</strong>
                      <span>{r.empId} · {r.department}</span>
                    </div>
                  </td>
                  <td>{r.type}</td>
                  <td>{r.from} to {r.to}</td>
                  <td>{r.days}</td>
                  <td>{r.reason}</td>
                  <td>
                    <span className={`leave-status ${r.status.toLowerCase()}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    {r.status === "Pending" ? (
                      <div className="leave-actions">
                        <button
                          className="approve-btn"
                          title="Approve"
                          onClick={() => updateStatus(r.id, "Approved")}
                        >
                          <Check size={17} />
                        </button>
                        <button
                          className="reject-btn"
                          title="Reject"
                          onClick={() => updateStatus(r.id, "Rejected")}
                        >
                          <X size={17} />
                        </button>
                      </div>
                    ) : (
                      <span className="leave-no-action">Reviewed</span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredRequests.length === 0 && (
                <tr>
                  <td colSpan="7" className="leave-empty">
                    No leave requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="leave-record-count">
          Showing {filteredRequests.length} of {requests.length} requests
        </div>
      </div>
    </div>
  );
}

export default Leaves;
