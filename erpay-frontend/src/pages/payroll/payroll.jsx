
import { useEffect, useState } from "react";
import {
  Wallet,
  Users,
  CheckCircle,
  Clock,
  Plus,
  Search,
  Trash2,
  X,
  IndianRupee,
} from "lucide-react";

import "./payroll.css";

const API = "http://localhost:5000/api";

function Payroll() {
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    employeeId: "",
    month: "",
    basicSalary: "",
    allowances: "0",
    deductions: "0",
  });

  const fetchData = async () => {
    try {
      const [payrollRes, employeeRes] = await Promise.all([
        fetch(`${API}/payroll`),
        fetch(`${API}/employees`),
      ]);

      const payrollData = await payrollRes.json();
      const employeeData = await employeeRes.json();

      if (payrollData.success) setPayrolls(payrollData.data);

      if (employeeData.success) {
        setEmployees(employeeData.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedEmployee = employees.find(
    (emp) => emp.employeeId === form.employeeId
  );

  const basic = Number(form.basicSalary) || 0;
  const allowances = Number(form.allowances) || 0;
  const deductions = Number(form.deductions) || 0;

  const netSalary = basic + allowances - deductions;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedEmployee) {
      alert("Please select an employee");
      return;
    }

    if (netSalary < 0) {
      alert("Deductions cannot exceed total earnings");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/payroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployee.employeeId,
          employeeName: selectedEmployee.fullName,
          department: selectedEmployee.department,
          month: form.month,
          basicSalary: basic,
          allowances,
          deductions,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create payroll");
      }

      alert("Payroll created successfully!");

      setForm({
        employeeId: "",
        month: "",
        basicSalary: "",
        allowances: "0",
        deductions: "0",
      });

      setShowForm(false);
      fetchData();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, paymentStatus) => {
    try {
      const response = await fetch(`${API}/payroll/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus }),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.message);

      fetchData();
    } catch (error) {
      alert(error.message || "Could not update payment status");
    }
  };

  const deletePayroll = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payroll?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/payroll/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.message);

      fetchData();
    } catch (error) {
      alert(error.message || "Could not delete payroll");
    }
  };

  const filteredPayrolls = payrolls.filter((item) =>
    `${item.employeeName} ${item.employeeId} ${item.department} ${item.month}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalPayroll = payrolls.reduce(
    (sum, item) => sum + item.netSalary,
    0
  );

  const paidCount = payrolls.filter(
    (item) => item.paymentStatus === "Paid"
  ).length;

  const pendingCount = payrolls.filter(
    (item) => item.paymentStatus === "Pending"
  ).length;

  const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  return (
    <div className="payroll-page">
      <div className="payroll-heading">
        <div>
          <h1>Payroll Management</h1>
          <p>Manage employee salaries and payments</p>
        </div>

        <button
          className="payroll-primary-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} /> Generate Payroll
        </button>
      </div>

      <div className="payroll-stats">
        <div className="payroll-stat-card">
          <div className="payroll-stat-icon purple">
            <Wallet />
          </div>
          <div>
            <p>Total Payroll</p>
            <h2>{money(totalPayroll)}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon blue">
            <Users />
          </div>
          <div>
            <p>Total Records</p>
            <h2>{payrolls.length}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon green">
            <CheckCircle />
          </div>
          <div>
            <p>Paid</p>
            <h2>{paidCount}</h2>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon orange">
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
            <h2>Salary Records</h2>
            <p>Employee-wise salary details</p>
          </div>

          <div className="payroll-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="payroll-table-wrapper">
          <table className="payroll-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Month</th>
                <th>Basic Salary</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayrolls.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.employeeName}</strong>
                    <small>{item.employeeId}</small>
                  </td>
                  <td>{item.month}</td>
                  <td>{money(item.basicSalary)}</td>
                  <td>{money(item.allowances)}</td>
                  <td>{money(item.deductions)}</td>
                  <td><strong>{money(item.netSalary)}</strong></td>
                  <td>
                    <span
                      className={`payroll-status ${item.paymentStatus.toLowerCase()}`}
                    >
                      {item.paymentStatus}
                    </span>
                  </td>
                  <td>
                    {item.paymentStatus === "Pending" ? (
                      <button
                        className="payroll-pay-btn"
                        onClick={() => updateStatus(item._id, "Paid")}
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <span className="payroll-paid-label">Completed</span>
                    )}

                    <button
                      className="payroll-delete-btn"
                      onClick={() => deletePayroll(item._id)}
                      title="Delete payroll"
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredPayrolls.length === 0 && (
                <tr>
                  <td colSpan="8" className="payroll-empty">
                    No payroll records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="payroll-modal-overlay">
          <div className="payroll-modal">
            <div className="payroll-modal-heading">
              <div>
                <h2>Generate Payroll</h2>
                <p>Create a new employee salary record</p>
              </div>

              <button
                className="payroll-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Select Employee</label>
              <select
                name="employeeId"
                value={form.employeeId}
                onChange={handleChange}
                required
              >
                <option value="">Choose employee</option>
                {employees
                  .filter((emp) => emp.status === "Active")
                  .map((emp) => (
                    <option key={emp._id} value={emp.employeeId}>
                      {emp.fullName} ({emp.employeeId})
                    </option>
                  ))}
              </select>

              {selectedEmployee && (
                <div className="payroll-employee-info">
                  Department: {selectedEmployee.department || "Not specified"}
                </div>
              )}

              <label>Salary Month</label>
              <input
                type="month"
                name="month"
                value={form.month}
                onChange={handleChange}
                required
              />

              <label>Basic Salary (₹)</label>
              <input
                type="number"
                name="basicSalary"
                min="0"
                value={form.basicSalary}
                onChange={handleChange}
                placeholder="Enter basic salary"
                required
              />

              <label>Allowances (₹)</label>
              <input
                type="number"
                name="allowances"
                min="0"
                value={form.allowances}
                onChange={handleChange}
              />

              <label>Deductions (₹)</label>
              <input
                type="number"
                name="deductions"
                min="0"
                value={form.deductions}
                onChange={handleChange}
              />

              <div className="payroll-net-preview">
                <span>Net Salary</span>
                <strong>
                  <IndianRupee size={17} />
                  {netSalary.toLocaleString("en-IN")}
                </strong>
              </div>

              <div className="payroll-form-actions">
                <button
                  type="button"
                  className="payroll-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="payroll-primary-btn"
                  disabled={loading || netSalary < 0}
                >
                  {loading ? "Saving..." : "Generate Payroll"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payroll;
