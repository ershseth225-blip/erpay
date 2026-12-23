
import {
  Users,
  UserCheck,
  CalendarDays,
  Wallet,
  ArrowUpRight
} from "lucide-react";

import "./dashboard.css";

function Dashboard() {
  const stats = [
    {
      title: "Total Employees",
      value: "248",
      change: "+12 this month",
      icon: Users,
      color: "green"
    },
    {
      title: "Present Today",
      value: "215",
      change: "86.7% attendance",
      icon: UserCheck,
      color: "blue"
    },
    {
      title: "On Leave",
      value: "12",
      change: "5% of workforce",
      icon: CalendarDays,
      color: "orange"
    },
    {
      title: "Monthly Payroll",
      value: "₹8.4L",
      change: "December 2026",
      icon: Wallet,
      color: "purple"
    }
  ];

  const employees = [
    { name: "Aarav Sharma", department: "Engineering", role: "Developer", status: "Active" },
    { name: "Priya Verma", department: "Human Resources", role: "HR Manager", status: "Active" },
    { name: "Rahul Mehta", department: "Finance", role: "Accountant", status: "On Leave" },
    { name: "Ananya Singh", department: "Marketing", role: "Designer", status: "Active" }
  ];

  const attendance = [
    { day: "Mon", value: 75 },
    { day: "Tue", value: 88 },
    { day: "Wed", value: 65 },
    { day: "Thu", value: 95 },
    { day: "Fri", value: 80 },
    { day: "Sat", value: 45 },
    { day: "Sun", value: 20 }
  ];

  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here's what's happening in your organization.</p>
        </div>
        <span className="date-label">December 2026</span>
      </div>

      <div className="stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={23} />
              </div>

              <p>{item.title}</p>
              <h2>{item.value}</h2>

              <span className="stat-change">
                <ArrowUpRight size={15} />
                {item.change}
              </span>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">

        <div className="dashboard-panel attendance-panel">
          <div className="panel-heading">
            <div>
              <h3>Attendance Overview</h3>
              <p>Weekly attendance statistics</p>
            </div>
            <span>This Week</span>
          </div>

          <div className="attendance-chart">
            {attendance.map((item) => (
              <div className="chart-column" key={item.day}>
                <div className="chart-bar-area">
                  <div
                    className="chart-bar"
                    style={{ height: `${item.value}%` }}
                  />
                </div>
                <span>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Quick Summary</h3>
              <p>Organization overview</p>
            </div>
          </div>

          <div className="summary-item">
            <span>Departments</span>
            <strong>8</strong>
          </div>

          <div className="summary-item">
            <span>New Employees</span>
            <strong>12</strong>
          </div>

          <div className="summary-item">
            <span>Pending Leaves</span>
            <strong>6</strong>
          </div>

          <div className="summary-item">
            <span>Payroll Status</span>
            <strong className="paid-status">Processing</strong>
          </div>
        </div>

      </div>

      <div className="dashboard-panel employee-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Employees</h3>
            <p>Latest employee records</p>
          </div>
          <span>View All</span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Position</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {employees.map((employee) => (
                <tr key={employee.name}>
                  <td>{employee.name}</td>
                  <td>{employee.department}</td>
                  <td>{employee.role}</td>
                  <td>
                    <span className={
                      employee.status === "Active"
                        ? "status-active"
                        : "status-leave"
                    }>
                      {employee.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default Dashboard;
