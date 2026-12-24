import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  CalendarDays,
  Wallet,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import "./dashboard.css";

const API = "http://localhost:5000/api";

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch all dashboard data
  const fetchDashboardData = useCallback(async () => {
    try {
      const [employeeRes, attendanceRes, leaveRes, payrollRes] =
        await Promise.all([
          fetch(`${API}/employees`),
          fetch(`${API}/attendance`),
          fetch(`${API}/leaves`),
          fetch(`${API}/payroll`),
        ]);

      if (
        !employeeRes.ok ||
        !attendanceRes.ok ||
        !leaveRes.ok ||
        !payrollRes.ok
      ) {
        throw new Error("Unable to fetch dashboard data");
      }

      const [employeeData, attendanceData, leaveData, payrollData] =
        await Promise.all([
          employeeRes.json(),
          attendanceRes.json(),
          leaveRes.json(),
          payrollRes.json(),
        ]);

      setEmployees(employeeData.data || []);
      setAttendance(attendanceData.data || []);
      setLeaves(leaveData.data || []);
      setPayrolls(payrollData.data || []);
    } catch (error) {
      console.error("Dashboard error:", error);
      alert("Unable to refresh dashboard. Check backend connection.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Manual refresh
  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  // Date calculations
  const today = getLocalDateKey(new Date());
  const currentMonth = today.slice(0, 7);

  const monthLabel = new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  // Employee calculations
  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
  );

  // Today's attendance
  const todayAttendance = attendance.filter(
    (record) =>
      record.date &&
      new Date(record.date).toISOString().slice(0, 10) === today
  );

  const presentToday = todayAttendance.filter(
    (record) => record.status === "Present"
  ).length;

  // Employees currently on approved leave
  const employeesOnLeave = leaves.filter((leave) => {
    if (leave.status !== "Approved") return false;

    const start = new Date(leave.startDate).toISOString().slice(0, 10);
    const end = new Date(leave.endDate).toISOString().slice(0, 10);

    return start <= today && end >= today;
  }).length;

  const pendingLeaves = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  // Payroll calculations
  const currentMonthPayroll = payrolls.filter(
    (record) => record.month === currentMonth
  );

  const totalPayroll = currentMonthPayroll.reduce(
    (sum, record) => sum + (Number(record.netSalary) || 0),
    0
  );

  const paidCount = currentMonthPayroll.filter(
    (record) => record.paymentStatus === "Paid"
  ).length;

  const pendingPayments = currentMonthPayroll.filter(
    (record) => record.paymentStatus === "Pending"
  ).length;

  // Department count
  const departments = new Set(
    employees.map((employee) => employee.department).filter(Boolean)
  );

  // Recent employees
  const recentEmployees = [...employees]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  // Weekly attendance chart
  const attendanceChart = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getLocalDateKey(date);

    const dayRecords = attendance.filter(
      (record) =>
        record.date &&
        new Date(record.date).toISOString().slice(0, 10) === dateKey
    );

    const present = dayRecords.filter(
      (record) => record.status === "Present"
    ).length;

    const percentage =
      dayRecords.length > 0
        ? Math.round((present / dayRecords.length) * 100)
        : 0;

    return {
      day: date.toLocaleDateString("en-IN", { weekday: "short" }),
      value: percentage,
    };
  });

  // Currency formatter
  const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  // Dashboard statistics
  const stats = [
    {
      title: "Total Employees",
      value: employees.length,
      change: `${activeEmployees.length} active employees`,
      icon: Users,
      color: "green",
    },
    {
      title: "Present Today",
      value: presentToday,
      change: `${todayAttendance.length} attendance records today`,
      icon: UserCheck,
      color: "blue",
    },
    {
      title: "On Leave",
      value: employeesOnLeave,
      change: `${pendingLeaves} pending requests`,
      icon: CalendarDays,
      color: "orange",
    },
    {
      title: "Monthly Payroll",
      value: money(totalPayroll),
      change: monthLabel,
      icon: Wallet,
      color: "purple",
    },
  ];

  // Initial loading
  if (loading) {
    return (
      <div className="dashboard">
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* Dashboard Heading */}
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here's what's happening in your organization.</p>
        </div>

        <div className="dashboard-actions">
          <span className="date-label">{monthLabel}</span>

          <button
            className="dashboard-refresh-btn"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "refresh-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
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

      {/* Charts and Summary */}
      <div className="dashboard-grid">

        {/* Attendance Chart */}
        <div className="dashboard-panel attendance-panel">
          <div className="panel-heading">
            <div>
              <h3>Attendance Overview</h3>
              <p>Last 7 days attendance statistics</p>
            </div>
            <span>Weekly</span>
          </div>

          <div className="attendance-chart">
            {attendanceChart.map((item, index) => (
              <div
                className="chart-column"
                key={`${item.day}-${index}`}
              >
                <div className="chart-bar-area">
                  <div
                    className="chart-bar"
                    style={{ height: `${item.value}%` }}
                    title={`${item.value}% attendance`}
                  />
                </div>

                <span>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Summary */}
        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Quick Summary</h3>
              <p>Organization overview</p>
            </div>
          </div>

          <div className="summary-item">
            <span>Departments</span>
            <strong>{departments.size}</strong>
          </div>

          <div className="summary-item">
            <span>Active Employees</span>
            <strong>{activeEmployees.length}</strong>
          </div>

          <div className="summary-item">
            <span>Pending Leaves</span>
            <strong>{pendingLeaves}</strong>
          </div>

          <div className="summary-item">
            <span>Paid Payrolls</span>
            <strong>{paidCount}</strong>
          </div>

          <div className="summary-item">
            <span>Pending Payments</span>
            <strong className="paid-status">
              {pendingPayments}
            </strong>
          </div>
        </div>
      </div>

      {/* Recent Employees */}
      <div className="dashboard-panel employee-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Employees</h3>
            <p>Latest employee records from database</p>
          </div>

          <span>{employees.length} Total</span>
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
              {recentEmployees.map((employee) => (
                <tr key={employee._id}>
                  <td>{employee.fullName}</td>
                  <td>{employee.department || "—"}</td>
                  <td>{employee.designation || "—"}</td>

                  <td>
                    <span
                      className={
                        employee.status === "Active"
                          ? "status-active"
                          : "status-leave"
                      }
                    >
                      {employee.status || "Unknown"}
                    </span>
                  </td>
                </tr>
              ))}

              {recentEmployees.length === 0 && (
                <tr>
                  <td colSpan="4">No employees found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default Dashboard;