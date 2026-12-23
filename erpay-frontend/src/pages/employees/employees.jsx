
import { useState } from "react";
import {
  Search,
  Plus,
  Users,
  Trash2,
  X,
  Pencil
} from "lucide-react";

import "./employees.css";

function Employees() {
  const [employees, setEmployees] = useState([
    {
      id: "EMP001",
      name: "Aarav Sharma",
      department: "Engineering",
      role: "Developer",
      email: "aarav@example.com",
      status: "Active"
    },
    {
      id: "EMP002",
      name: "Priya Verma",
      department: "HR",
      role: "HR Manager",
      email: "priya@example.com",
      status: "Active"
    },
    {
      id: "EMP003",
      name: "Rahul Mehta",
      department: "Finance",
      role: "Accountant",
      email: "rahul@example.com",
      status: "On Leave"
    },
    {
      id: "EMP004",
      name: "Ananya Singh",
      department: "Marketing",
      role: "Designer",
      email: "ananya@example.com",
      status: "Active"
    }
  ]);

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    department: "Engineering",
    role: "",
    email: ""
  });

  // Search and department filter
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(search.toLowerCase()) ||
      employee.id.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      department === "All" ||
      employee.department === department;

    return matchesSearch && matchesDepartment;
  });

  // Open form for adding employee
  function openAddForm() {
    setEditingId(null);

    setForm({
      name: "",
      department: "Engineering",
      role: "",
      email: ""
    });

    setShowForm(true);
  }

  // Open form for editing employee
  function editEmployee(employee) {
    setEditingId(employee.id);

    setForm({
      name: employee.name,
      department: employee.department,
      role: employee.role,
      email: employee.email
    });

    setShowForm(true);
  }

  // Add or update employee
  function saveEmployee(e) {
    e.preventDefault();

    if (editingId) {
      setEmployees((previousEmployees) =>
        previousEmployees.map((employee) =>
          employee.id === editingId
            ? { ...employee, ...form }
            : employee
        )
      );
    } else {
      const highestId = employees.reduce((max, employee) => {
        const number = Number(employee.id.replace("EMP", ""));
        return Math.max(max, number);
      }, 0);

      const newEmployee = {
        id: `EMP${String(highestId + 1).padStart(3, "0")}`,
        ...form,
        status: "Active"
      };

      setEmployees((previousEmployees) => [
        ...previousEmployees,
        newEmployee
      ]);
    }

    closeForm();
  }

  // Close and reset form
  function closeForm() {
    setShowForm(false);
    setEditingId(null);

    setForm({
      name: "",
      department: "Engineering",
      role: "",
      email: ""
    });
  }

  // Delete employee
  function deleteEmployee(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (confirmed) {
      setEmployees((previousEmployees) =>
        previousEmployees.filter((employee) => employee.id !== id)
      );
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
              {filteredEmployees.map((employee) => (
                <tr key={employee.id}>

                  <td>{employee.id}</td>

                  <td className="employee-name">
                    {employee.name}
                  </td>

                  <td>{employee.department}</td>

                  <td>{employee.role}</td>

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
                      onClick={() => deleteEmployee(employee.id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>

                </tr>
              ))}

              {filteredEmployees.length === 0 && (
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

              <label>Full Name</label>

              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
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
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value })
                }
                placeholder="Enter job position"
              />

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

    </div>
  );
}

export default Employees;
