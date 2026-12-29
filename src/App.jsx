import { useState } from "react";

const sampleEmployees = [
  {
    id: 1,
    name: "Aarav Sharma",
    email: "aarav@example.com",
    department: "IT",
    salary: 45000,
    joiningDate: "2024-01-15"
  },
  {
    id: 2,
    name: "Priya Patel",
    email: "priya@example.com",
    department: "HR",
    salary: 38000,
    joiningDate: "2023-08-10"
  },
  {
    id: 3,
    name: "Rohan Mehta",
    email: "rohan@example.com",
    department: "Finance",
    salary: 52000,
    joiningDate: "2022-06-20"
  }
];

const emptyForm = {
  name: "",
  email: "",
  department: "",
  salary: "",
  joiningDate: ""
};

function App() {
  const [employees, setEmployees] = useState(() => {
    try {
      const saved = localStorage.getItem("employees");

      return saved === null ? sampleEmployees : JSON.parse(saved);
    } catch {
      return sampleEmployees;
    }
  });

  const [page, setPage] = useState("dashboard");
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  function saveEmployees(updatedEmployees) {
    try {
      localStorage.setItem(
        "employees",
        JSON.stringify(updatedEmployees)
      );

      setEmployees(updatedEmployees);
      return true;
    } catch {
      setMessage("Unable to save data in browser storage.");
      return false;
    }
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditId(null);
    setMessage("");
    setPage("form");
  }

  function editEmployee(employee) {
    setForm({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      salary: employee.salary,
      joiningDate: employee.joiningDate
    });

    setEditId(employee.id);
    setMessage("");
    setPage("form");
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim();
    const salary = Number(form.salary);

    if (!name || !email || !form.department || !form.joiningDate) {
      setMessage("Please fill in all fields.");
      return;
    }

    if (
      form.salary === "" ||
      !Number.isFinite(salary) ||
      salary < 0
    ) {
      setMessage("Please enter a valid salary.");
      return;
    }

    const duplicateEmail = employees.some(
      (employee) =>
        employee.email.toLowerCase() === email.toLowerCase() &&
        employee.id !== editId
    );

    if (duplicateEmail) {
      setMessage("This email is already registered.");
      return;
    }

    const employeeData = {
      name,
      email,
      department: form.department,
      salary,
      joiningDate: form.joiningDate
    };

    let updatedEmployees;

    if (editId !== null) {
      updatedEmployees = employees.map((employee) =>
        employee.id === editId
          ? { ...employee, ...employeeData }
          : employee
      );
    } else {
      const newEmployee = {
        id: crypto.randomUUID(),
        ...employeeData
      };

      updatedEmployees = [...employees, newEmployee];
    }

    if (saveEmployees(updatedEmployees)) {
      setMessage(
        editId !== null
          ? "Employee updated successfully!"
          : "Employee added successfully!"
      );

      setForm(emptyForm);
      setEditId(null);
      setPage("employees");
    }
  }

  function deleteEmployee(id) {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      const updatedEmployees = employees.filter(
        (employee) => employee.id !== id
      );

      if (saveEmployees(updatedEmployees)) {
        setMessage("Employee deleted successfully!");
      }
    }
  }

  const filteredEmployees = employees.filter((employee) =>
    `${employee.name} ${employee.email} ${employee.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalSalary = employees.reduce(
    (total, employee) => total + Number(employee.salary),
    0
  );

  const totalDepartments = new Set(
    employees.map((employee) => employee.department)
  ).size;

  const formatCurrency = (amount) =>
    Number(amount).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    });

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h3 className="brand">EmployeeHub</h3>

        <p className="menu-title">MAIN MENU</p>

        <button
          className={page === "dashboard" ? "menu active" : "menu"}
          onClick={() => {
            setPage("dashboard");
            setMessage("");
          }}
        >
          ◫ Dashboard
        </button>

        <button
          className={page === "employees" ? "menu active" : "menu"}
          onClick={() => {
            setPage("employees");
            setMessage("");
          }}
        >
          ☷ All Employees
        </button>

        <button
          className={page === "form" ? "menu active" : "menu"}
          onClick={openAddForm}
        >
          + Add Employee
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <h5>Employee Management System</h5>
          <div className="profile">AD</div>
        </header>

        <div className="content">

          {message && (
            <div className="alert alert-info" role="status">
              {message}
            </div>
          )}

          {/* DASHBOARD */}
          {page === "dashboard" && (
            <>
              <div className="page-heading">
                <div>
                  <h2>Dashboard Overview</h2>
                  <p>Welcome to your employee management dashboard.</p>
                </div>

                <button
                  className="btn btn-primary"
                  onClick={openAddForm}
                >
                  + Add Employee
                </button>
              </div>

              <div className="row g-4 mb-4">

                <div className="col-md-4">
                  <div className="stat-card">
                    <div className="stat-icon purple">👥</div>
                    <p>Total Employees</p>
                    <h2>{employees.length}</h2>
                    <span>Registered employees</span>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="stat-card">
                    <div className="stat-icon blue">▦</div>
                    <p>Departments</p>
                    <h2>{totalDepartments}</h2>
                    <span>Active departments</span>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="stat-card">
                    <div className="stat-icon green">₹</div>
                    <p>Total Monthly Salary</p>
                    <h2>{formatCurrency(totalSalary)}</h2>
                    <span>Combined monthly salaries</span>
                  </div>
                </div>

              </div>

              <div className="panel">
                <div className="panel-header">
                  <h5>Recent Employees</h5>

                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setPage("employees")}
                  >
                    View All
                  </button>
                </div>

                <EmployeeTable
                  employees={employees.slice(-5).reverse()}
                  editEmployee={editEmployee}
                  deleteEmployee={deleteEmployee}
                  formatCurrency={formatCurrency}
                />
              </div>
            </>
          )}

          {/* ALL EMPLOYEES */}
          {page === "employees" && (
            <>
              <div className="page-heading">
                <div>
                  <h2>All Employees</h2>
                  <p>View and manage employee information.</p>
                </div>

                <button
                  className="btn btn-primary"
                  onClick={openAddForm}
                >
                  + Add Employee
                </button>
              </div>

              <div className="panel">

                <div className="panel-header">
                  <h5>Employee Directory</h5>

                  <input
                    type="search"
                    className="form-control search-box"
                    placeholder="Search employees..."
                    aria-label="Search employees"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <EmployeeTable
                  employees={filteredEmployees}
                  editEmployee={editEmployee}
                  deleteEmployee={deleteEmployee}
                  formatCurrency={formatCurrency}
                />

              </div>
            </>
          )}

          {/* ADD / EDIT EMPLOYEE */}
          {page === "form" && (
            <>
              <div className="page-heading">
                <div>
                  <h2>
                    {editId !== null ? "Edit Employee" : "Add Employee"}
                  </h2>
                  <p>Enter employee details below.</p>
                </div>
              </div>

              <div className="panel form-panel">

                <form onSubmit={handleSubmit}>

                  <div className="row g-3">

                    <div className="col-md-6">
                      <label className="form-label">Full Name</label>

                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Email Address</label>

                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Department</label>

                      <select
                        name="department"
                        className="form-select"
                        value={form.department}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Department</option>
                        <option value="IT">IT</option>
                        <option value="HR">HR</option>
                        <option value="Finance">Finance</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Sales">Sales</option>
                        <option value="Operations">Operations</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Monthly Salary</label>

                      <input
                        type="number"
                        name="salary"
                        className="form-control"
                        value={form.salary}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Joining Date</label>

                      <input
                        type="date"
                        name="joiningDate"
                        className="form-control"
                        value={form.joiningDate}
                        onChange={handleChange}
                        required
                      />
                    </div>

                  </div>

                  <div className="form-actions">

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setPage("employees");
                        setMessage("");
                      }}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="btn btn-primary"
                    >
                      {editId !== null
                        ? "Update Employee"
                        : "Save Employee"}
                    </button>

                  </div>

                </form>

              </div>
            </>
          )}

        </div>
      </main>
    </div>
  );
}

function EmployeeTable({
  employees,
  editEmployee,
  deleteEmployee,
  formatCurrency
}) {
  return (
    <div className="table-responsive">
      <table className="table employee-table align-middle">

        <thead>
          <tr>
            <th>Employee</th>
            <th>Department</th>
            <th>Salary</th>
            <th>Joining Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {employees.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center py-4">
                No employees found.
              </td>
            </tr>
          ) : (
            employees.map((employee) => (
              <tr key={employee.id}>

                <td>
                  <div className="employee-info">

                    <div className="employee-avatar">
                      {employee.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>{employee.name}</strong>
                      <small>{employee.email}</small>
                    </div>

                  </div>
                </td>

                <td>
                  <span className="department-badge">
                    {employee.department}
                  </span>
                </td>

                <td>{formatCurrency(employee.salary)}</td>

                <td>{employee.joiningDate}</td>

                <td>
                  <div className="d-flex gap-2">

                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => editEmployee(employee)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => deleteEmployee(employee.id)}
                    >
                      Delete
                    </button>

                  </div>
                </td>

              </tr>
            ))
          )}
        </tbody>

      </table>
    </div>
  );
}

export default App;