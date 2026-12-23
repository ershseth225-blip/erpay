
import { useState } from "react";
import {
  Wallet,
  Users,
  IndianRupee,
  Clock,
  Search,
  Download,
  CheckCircle,
  X,
} from "lucide-react";
import "./payroll.css";

const initialPayroll = [
  {
    id: 1,
    empId: "EMP001",
    name: "Aarav Sharma",
    department: "Engineering",
    basic: 35000,
    allowances: 8000,
    deductions: 2500,
    status: "Paid",
  },
  {
    id: 2,
    empId: "EMP002",
    name: "Priya Verma",
    department: "HR",
    basic: 30000,
    allowances: 6000,
    deductions: 2000,
    status: "Pending",
  },
  {
    id: 3,
    empId: "EMP003",
    name: "Rahul Mehta",
    department: "Finance",
    basic: 40000,
    allowances: 9000,
    deductions: 3000,
    status: "Paid",
  },
  {
    id: 4,
    empId: "EMP004",
    name: "Ananya Singh",
    department: "Marketing",
    basic: 32000,
    allowances: 7000,
    deductions: 2500,
    status: "Pending",
  },
  {
    id: 5,
    empId: "EMP005",
    name: "Kabir Malhotra",
    department: "Engineering",
    basic: 38000,
    allowances: 8500,
    deductions: 3000,
    status: "Paid",
  },
];

function Payroll() {
  const [payroll, setPayroll] = useState(initialPayroll);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const getNetSalary = (employee) =>
    employee.basic + employee.allowances - employee.deductions;

  const totalSalary = payroll.reduce(
    (sum, employee) => sum + getNetSalary(employee),
    0
  );

  const paidCount = payroll.filter((e) => e.status === "Paid").length;
  const pendingCount = payroll.filter((e) => e.status === "Pending").length;

  const filteredPayroll = payroll.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(search.toLowerCase()) ||
      employee.empId.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || employee.status === filter;

    return matchesSearch && matchesFilter;
  });

  const markAsPaid = (id) => {
    setPayroll((previous) =>
      previous.map((employee) =>
        employee.id === id ? { ...employee, status: "Paid" } : employee
      )
    );
  };

  const exportPayroll = () => {
    const headings = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Basic Salary",
      "Allowances",
      "Deductions",
      "Net Salary",
      "Status",
    ];

    const rows = payroll.map((e) => [
      e.empId,
      e.name,
      e.department,
      e.basic,
      e.allowances,
      e.deductions,
      getNetSalary(e),
      e.status,
    ]);

    const csv = [headings, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "erpay-payroll.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN")}`;

  return (
    <div className="payroll-page">
      <div className="payroll-header">
        <div>
          <h1>Payroll Management</h1>
          <p>Manage employee salaries and monthly payroll.</p>
        </div>

        <button className="payroll-export-btn" onClick={exportPayroll}>
          <Download size={17} />
          Export Payroll
        </button>
      </div>

      <div className="payroll-month-banner">
        <div>
          <span>PAYROLL PERIOD</span>
          <h2>December 2026</h2>
        </div>
        <Wallet size={27} />
      </div>

      <div className="payroll-stats">
        <div className="payroll-stat-card">
          <div className="payroll-stat-icon salary-stat">
            <IndianRupee />
          </div>
          <div>
            <p>Total Net Payroll</p>
            <h2>{formatCurrency(totalSalary)}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon employees-stat">
            <Users />
          </div>
          <div>
            <p>Total Employees</p>
            <h2>{payroll.length}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon paid-stat">
            <CheckCircle />
          </div>
          <div>
            <p>Paid</p>
            <h2>{paidCount}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon pending-stat">
            <Clock />
          </div>
          <div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>
      </div>

      <div className="payroll-table-card">
        <div className="payroll-table-heading">
          <div>
            <h2>Employee Salary Details</h2>
            <p>December 2026 salary records</p>
          </div>
        </div>

        <div className="payroll-toolbar">
          <div className="payroll-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search employee or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Employees</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="payroll-table-wrapper">
          <table className="payroll-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Basic Salary</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayroll.map((employee) => (
                <tr key={employee.id}>
                  <td>
                    <div className="payroll-employee">
                      <strong>{employee.name}</strong>
                      <span>{employee.empId} · {employee.department}</span>
                    </div>
                  </td>

                  <td>{formatCurrency(employee.basic)}</td>
                  <td>{formatCurrency(employee.allowances)}</td>
                  <td>{formatCurrency(employee.deductions)}</td>

                  <td className="net-salary">
                    {formatCurrency(getNetSalary(employee))}
                  </td>

                  <td>
                    <span className={`payroll-status ${employee.status.toLowerCase()}`}>
                      {employee.status}
                    </span>
                  </td>

                  <td>
                    <div className="payroll-actions">
                      <button
                        className="view-salary-btn"
                        onClick={() => setSelectedEmployee(employee)}
                      >
                        View
                      </button>

                      {employee.status === "Pending" && (
                        <button
                          className="mark-paid-btn"
                          onClick={() => markAsPaid(employee.id)}
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPayroll.length === 0 && (
                <tr>
                  <td colSpan="7" className="payroll-empty">
                    No payroll records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="payroll-record-count">
          Showing {filteredPayroll.length} of {payroll.length} employees
        </div>
      </div>

      {selectedEmployee && (
        <div className="payroll-modal-overlay">
          <div className="payroll-modal">
            <div className="payroll-modal-header">
              <div>
                <h2>Salary Details</h2>
                <p>{selectedEmployee.name} · {selectedEmployee.empId}</p>
              </div>
              <button
                className="close-payroll-modal"
                onClick={() => setSelectedEmployee(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="salary-breakdown">
              <div>
                <span>Basic Salary</span>
                <strong>{formatCurrency(selectedEmployee.basic)}</strong>
              </div>
              <div>
                <span>Allowances</span>
                <strong>{formatCurrency(selectedEmployee.allowances)}</strong>
              </div>
              <div>
                <span>Deductions</span>
                <strong className="deduction-amount">
                  - {formatCurrency(selectedEmployee.deductions)}
                </strong>
              </div>
              <div className="salary-total">
                <span>Net Salary</span>
                <strong>{formatCurrency(getNetSalary(selectedEmployee))}</strong>
              </div>
            </div>

            <button
              className="close-details-btn"
              onClick={() => setSelectedEmployee(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payroll;
