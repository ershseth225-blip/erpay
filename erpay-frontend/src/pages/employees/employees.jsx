
import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Users,
  Trash2,
  X,
  Pencil
} from "lucide-react";

import "./employees.css";

const API_URL = "http://localhost:5000/api/employees";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const emptyForm = {
    employeeId: "",
    fullName: "",
    email: "",
    phone: "",
    department: "Engineering",
    designation: "",
    employmentType: "Full-time",
    joiningDate: "",
    salary: "",
    status: "Active"
  };

  const [form, setForm] = useState(emptyForm);

  // Fetch employees from MongoDB
  async function fetchEmployees() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch employees");
      }

      setEmployees(result.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Search and department filter
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.fullName.toLowerCase().includes(search.toLowerCase()) ||
      employee.employeeId.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      department === "All" ||
      employee.department === department;

    return matchesSearch && matchesDepartment;
  });

  // Open add form
  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  }

  // Open edit form
  function editEmployee(employee) {
    setEditingId(employee._id);

    setForm({
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      email: employee.email,
      phone: employee.phone || "",
      department: employee.department,
      designation: employee.designation,
      employmentType: employee.employmentType,
      joiningDate: new Date(employee.joiningDate)
        .toISOString()
        .split("T")[0],
      salary: employee.salary,
      status: employee.status
    });

    setError("");
    setShowForm(true);
  }

  // Add or update employee
  async function saveEmployee(e) {
    e.preventDefault();
    setError("");

    const employeeData = {
      ...form,
      salary: Number(form.salary) || 0
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(employeeData)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save employee");
      }

      await fetchEmployees();
      closeForm();
    } catch (error) {
      setError(error.message);
    }
  }

  // Close form
  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  // Delete employee
  async function deleteEmployee(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete employee");
      }

      await fetchEmployees();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <div className="employees-page">

      {/* Page Heading */}
      <div className="employees-heading">
        <div>
          <h1>Employees</h1>
          <p>Manage your organization's employee records.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      {/* Employee Statistics */}
      <div className="employee-stats">
        <div className="employee-stat-card">
          <Users size={23} />
          <div>
            <p>Total Employees</p>
            <h2>{employees.length}</h2>
          </div>
        </div>
      </div>

      {/* Employee Directory */}
      <div className="employee-directory">

        <div className="directory-toolbar">

          <div className="employee-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search by name or employee ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="All">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="HR">HR</option>
            <option value="Finance">Finance</option>
            <option value="Marketing">Marketing</option>
          </select>

        </div>

        {/* Employee Table */}
        <div className="employee-table-wrapper">
          <table className="employee-table">

            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Position</th>
                <th>Email</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td colSpan="7" className="no-employees">
                    Loading employees...
                  </td>
                </tr>
              )}

              {!loading && filteredEmployees.map((employee) => (
                <tr key={employee._id}>

                  <td>{employee.employeeId}</td>

                  <td className="employee-name">
                    {employee.fullName}
                  </td>

                  <td>{employee.department}</td>

                  <td>{employee.designation}</td>

                  <td>{employee.email}</td>

                  <td>
                    <span
                      className={
                        employee.status === "Active"
                          ? "employee-active"
                          : "employee-leave"
                      }
                    >
                      {employee.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="edit-employee-btn"
                      title="Edit employee"
                      onClick={() => editEmployee(employee)}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="delete-employee-btn"
                      title="Delete employee"
                      onClick={() => deleteEmployee(employee._id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>

                </tr>
              ))}

              {!loading && filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan="7" className="no-employees">
                    No employees found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="employee-count">
          Showing {filteredEmployees.length} of {employees.length} employees
        </div>

      </div>

      {/* Add/Edit Employee Modal */}
      {showForm && (
        <div className="employee-modal-overlay">

          <div className="employee-modal">

            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Employee" : "Add New Employee"}
                </h2>

                <p>Enter the employee details below.</p>
              </div>

              <button
                type="button"
                onClick={closeForm}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveEmployee}>

              <label>Employee ID</label>
              <input
                required
                value={form.employeeId}
                onChange={(e) =>
                  setForm({ ...form, employeeId: e.target.value })
                }
                placeholder="Example: EMP003"
              />

              <label>Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) =>
                  setForm({ ...form, fullName: e.target.value })
                }
                placeholder="Enter employee name"
              />

              <label>Email Address</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                placeholder="Enter email address"
              />

              <label>Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
                placeholder="Enter phone number"
              />

              <label>Department</label>
              <select
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
              >
                <option value="Engineering">Engineering</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
              </select>

              <label>Job Position</label>
              <input
                required
                value={form.designation}
                onChange={(e) =>
                  setForm({ ...form, designation: e.target.value })
                }
                placeholder="Enter job position"
              />

              <label>Employment Type</label>
              <select
                value={form.employmentType}
                onChange={(e) =>
                  setForm({ ...form, employmentType: e.target.value })
                }
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </select>

              <label>Joining Date</label>
              <input
                required
                type="date"
                value={form.joiningDate}
                onChange={(e) =>
                  setForm({ ...form, joiningDate: e.target.value })
                }
              />

              <label>Salary</label>
              <input
                type="number"
                min="0"
                value={form.salary}
                onChange={(e) =>
                  setForm({ ...form, salary: e.target.value })
                }
                placeholder="Enter salary"
              />

              <label>Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              {error && (
                <p style={{ color: "red" }}>{error}</p>
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-employee-btn"
                >
                  {editingId ? "Update Employee" : "Save Employee"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {error && !showForm && (
        <p style={{ color: "red" }}>{error}</p>
      )}

    </div>
  );
}

export default Employees;
