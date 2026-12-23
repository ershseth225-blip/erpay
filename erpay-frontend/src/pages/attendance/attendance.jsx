
import { useState } from "react";
import {
  CalendarCheck,
  Users,
  Clock,
  UserX,
  Search,
  Download
} from "lucide-react";

import "./attendance.css";

function Attendance() {
  const [records, setRecords] = useState([
    { id: "EMP001", name: "Aarav Sharma", department: "Engineering", checkIn: "09:02 AM", checkOut: "06:05 PM", status: "Present" },
    { id: "EMP002", name: "Priya Verma", department: "HR", checkIn: "09:15 AM", checkOut: "06:10 PM", status: "Late" },
    { id: "EMP003", name: "Rahul Mehta", department: "Finance", checkIn: "-", checkOut: "-", status: "Absent" },
    { id: "EMP004", name: "Ananya Singh", department: "Marketing", checkIn: "08:55 AM", checkOut: "06:00 PM", status: "Present" },
    { id: "EMP005", name: "Kabir Malhotra", department: "Engineering", checkIn: "09:05 AM", checkOut: "-", status: "Present" }
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const presentCount = records.filter(r => r.status === "Present").length;
  const lateCount = records.filter(r => r.status === "Late").length;
  const absentCount = records.filter(r => r.status === "Absent").length;

  const filteredRecords = records.filter(record => {
    const matchesSearch =
      record.name.toLowerCase().includes(search.toLowerCase()) ||
      record.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || record.status === filter;

    return matchesSearch && matchesFilter;
  });

  function updateStatus(id, status) {
    setRecords(previous =>
      previous.map(record =>
        record.id === id ? { ...record, status } : record
      )
    );
  }

  function exportAttendance() {
    const headings = ["Employee ID", "Name", "Department", "Check In", "Check Out", "Status"];

    const rows = filteredRecords.map(record => [
      record.id,
      record.name,
      record.department,
      record.checkIn,
      record.checkOut,
      record.status
    ]);

    const csv = [headings, ...rows]
      .map(row => row.map(value => `"${value}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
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
        <span>Sample Attendance Records</span>
      </div>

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
              {filteredRecords.map(record => (
                <tr key={record.id}>
                  <td>{record.id}</td>
                  <td className="attendance-employee-name">{record.name}</td>
                  <td>{record.department}</td>
                  <td>{record.checkIn}</td>
                  <td>{record.checkOut}</td>

                  <td>
                    <span className={`attendance-status ${record.status.toLowerCase()}`}>
                      {record.status}
                    </span>
                  </td>

                  <td>
                    <select
                      className="status-select"
                      value={record.status}
                      onChange={e => updateStatus(record.id, e.target.value)}
                    >
                      <option value="Present">Present</option>
                      <option value="Late">Late</option>
                      <option value="Absent">Absent</option>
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
