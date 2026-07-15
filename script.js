/* =========================================================
   EMPLOYEE MANAGEMENT SYSTEM — script.js
   Handles: state, CRUD, validation, search/filter, storage
   ========================================================= */
 
const STORAGE_KEY = "ems.employees";
 
/* ---------- Sample seed data (used only on first run) ---------- */
const SEED_EMPLOYEES = [
  { id: 101, name: "Asha Kapoor",     email: "asha.kapoor@company.com",     department: "Engineering",     position: "Frontend Developer", salary: 4200 },
  { id: 102, name: "Daniel Wren",     email: "daniel.wren@company.com",     department: "Design",          position: "Product Designer",   salary: 3900 },
  { id: 103, name: "Priya Menon",     email: "priya.menon@company.com",     department: "Human Resources", position: "HR Coordinator",     salary: 3200 },
  { id: 104, name: "Marcus Chen",     email: "marcus.chen@company.com",     department: "Sales",           position: "Account Executive",  salary: 3600 },
  { id: 105, name: "Elena Fischer",   email: "elena.fischer@company.com",   department: "Finance",         position: "Financial Analyst",  salary: 4400 },
];
 
/* ---------- App state ---------- */
let employees = [];
let currentSearch = "";
let currentDept = "all";
 
/* ---------- DOM references ---------- */
const form            = document.getElementById("employeeForm");
const tableBody        = document.getElementById("employeeTableBody");
const formStatus       = document.getElementById("formStatus");
const searchInput      = document.getElementById("searchInput");
const filterDept       = document.getElementById("filterDept");
const clearFiltersBtn  = document.getElementById("clearFiltersBtn");
const emptyResetBtn    = document.getElementById("emptyResetBtn");
const emptyState       = document.getElementById("emptyState");
const resultCount      = document.getElementById("resultCount");
const navToggle        = document.getElementById("navToggle");
const mainNav           = document.querySelector(".main-nav");
 
const statTotal   = document.getElementById("statTotal");
const statDepts   = document.getElementById("statDepts");
const statPayroll = document.getElementById("statPayroll");
 
/* =========================================================
   STORAGE
   ========================================================= */
 
function loadEmployees() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      employees = JSON.parse(raw);
      return;
    } catch (e) {
      console.warn("Could not parse saved employees, reseeding.", e);
    }
  }
  employees = [...SEED_EMPLOYEES];
  saveEmployees();
}
 
function saveEmployees() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
}
 
/* =========================================================
   RENDERING
   ========================================================= */
 
function formatSalary(value) {
  return "$" + Number(value).toLocaleString("en-US");
}
 
function getFilteredEmployees() {
  const query = currentSearch.trim().toLowerCase();
  return employees.filter((emp) => {
    const matchesSearch = !query || emp.name.toLowerCase().includes(query);
    const matchesDept = currentDept === "all" || emp.department === currentDept;
    return matchesSearch && matchesDept;
  });
}
 
function renderTable() {
  const filtered = getFilteredEmployees();
  tableBody.innerHTML = "";
 
  filtered.forEach((emp) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="cell-id">#${emp.id}</td>
      <td class="cell-name">${escapeHtml(emp.name)}</td>
      <td>${escapeHtml(emp.email)}</td>
      <td><span class="dept-pill">${escapeHtml(emp.department)}</span></td>
      <td>${escapeHtml(emp.position)}</td>
      <td class="cell-salary">${formatSalary(emp.salary)}</td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" data-action="delete" data-id="${emp.id}">Delete</button>
        </div>
      </td>
    `;
    tableBody.appendChild(row);
  });
 
  resultCount.textContent = filtered.length;
  emptyState.hidden = filtered.length !== 0;
  updateStats();
}
 
function updateStats() {
  const total = employees.length;
  const depts = new Set(employees.map((e) => e.department)).size;
  const payroll = employees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
 
  statTotal.textContent = total;
  statDepts.textContent = depts;
  statPayroll.textContent = formatSalary(payroll);
}
 
/* Basic HTML-escaping so table data can never break markup */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}
 
/* =========================================================
   FORM HANDLING / VALIDATION
   ========================================================= */
 
function showFieldError(fieldId, message) {
  const el = document.getElementById(`err-${fieldId}`);
  if (el) el.textContent = message || "";
}
 
function clearFieldErrors() {
  ["empName", "empEmail", "empDept", "empPosition", "empSalary"].forEach((id) =>
    showFieldError(id, "")
  );
}
 
function validateForm(data) {
  let valid = true;
 
  if (!data.name || data.name.trim().length < 2) {
    showFieldError("empName", "Enter the employee's full name.");
    valid = false;
  }
 
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(data.email)) {
    showFieldError("empEmail", "Enter a valid email address.");
    valid = false;
  } else if (employees.some((e) => e.email.toLowerCase() === data.email.toLowerCase())) {
    showFieldError("empEmail", "This email is already on file.");
    valid = false;
  }
 
  if (!data.department) {
    showFieldError("empDept", "Select a department.");
    valid = false;
  }
 
  if (!data.position || data.position.trim().length < 2) {
    showFieldError("empPosition", "Enter a position/title.");
    valid = false;
  }
 
  if (!data.salary || Number(data.salary) <= 0) {
    showFieldError("empSalary", "Enter a salary greater than 0.");
    valid = false;
  }
 
  return valid;
}
 
function nextId() {
  return employees.length ? Math.max(...employees.map((e) => e.id)) + 1 : 101;
}
 
function handleFormSubmit(e) {
  e.preventDefault();
  clearFieldErrors();
  formStatus.textContent = "";
  formStatus.classList.remove("is-error");
 
  const data = {
    name: form.empName.value,
    email: form.empEmail.value,
    department: form.empDept.value,
    position: form.empPosition.value,
    salary: form.empSalary.value,
  };
 
  if (!validateForm(data)) {
    formStatus.textContent = "Please fix the highlighted fields.";
    formStatus.classList.add("is-error");
    return;
  }
 
  const newEmployee = {
    id: nextId(),
    name: data.name.trim(),
    email: data.email.trim(),
    department: data.department,
    position: data.position.trim(),
    salary: Number(data.salary),
  };
 
  employees.push(newEmployee);
  saveEmployees();
  renderTable();
 
  form.reset();
  formStatus.textContent = `Added ${newEmployee.name} to the ledger (#${newEmployee.id}).`;
}
 
/* =========================================================
   DELETE
   ========================================================= */
 
function handleTableClick(e) {
  const btn = e.target.closest("[data-action='delete']");
  if (!btn) return;
 
  const id = Number(btn.dataset.id);
  const emp = employees.find((e) => e.id === id);
  if (!emp) return;
 
  const confirmed = window.confirm(`Remove ${emp.name} from the ledger?`);
  if (!confirmed) return;
 
  employees = employees.filter((e) => e.id !== id);
  saveEmployees();
  renderTable();
}
 
/* =========================================================
   SEARCH & FILTER
   ========================================================= */
 
function handleSearchInput(e) {
  currentSearch = e.target.value;
  renderTable();
}
 
function handleFilterChange(e) {
  currentDept = e.target.value;
  renderTable();
}
 
function resetFilters() {
  currentSearch = "";
  currentDept = "all";
  searchInput.value = "";
  filterDept.value = "all";
  renderTable();
}
 
/* =========================================================
   MOBILE NAV
   ========================================================= */
 
function toggleNav() {
  const isOpen = mainNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
}
 
/* =========================================================
   INIT
   ========================================================= */
 
function init() {
  loadEmployees();
  renderTable();
 
  form.addEventListener("submit", handleFormSubmit);
  tableBody.addEventListener("click", handleTableClick);
  searchInput.addEventListener("input", handleSearchInput);
  filterDept.addEventListener("change", handleFilterChange);
  clearFiltersBtn.addEventListener("click", resetFilters);
  emptyResetBtn.addEventListener("click", resetFilters);
  navToggle.addEventListener("click", toggleNav);
}
 
document.addEventListener("DOMContentLoaded", init);