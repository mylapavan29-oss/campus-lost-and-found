
/* =========================================
   CAMPUSFIND - MAIN WEBSITE JAVASCRIPT
   Website + Authentication + Admin Dashboard
   + My Reports Dashboard
========================================= */

// API URLS
const API_URL = "/api/items";
const AUTH_URL = "/api/auth";
const ADMIN_URL = "/api/admin";

// =========================================
// DOM ELEMENTS
// =========================================

// Navbar
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
const userInfo = document.getElementById("userInfo");
const loggedInUser = document.getElementById("loggedInUser");
const adminDashboardBtn = document.getElementById("adminDashboardBtn");
const myReportsBtn = document.getElementById("myReportsBtn");
const logoutBtn = document.getElementById("logoutBtn");
const reportBtn = document.getElementById("reportBtn");
const heroReportBtn = document.getElementById("heroReportBtn");

// Items
const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const typeFilter = document.getElementById("typeFilter");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const totalItems = document.getElementById("totalItems");

// My Reports
const myReportsSection = document.getElementById("myReportsSection");
const myReportsGrid = document.getElementById("myReportsGrid");
const myReportsEmpty = document.getElementById("myReportsEmpty");

// Auth modal
const authModal = document.getElementById("authModal");
const authTitle = document.getElementById("authTitle");
const closeAuthModal = document.getElementById("closeAuthModal");
const authForm = document.getElementById("authForm");
const nameField = document.getElementById("nameField");
const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authSubmit = document.getElementById("authSubmit");
const authSwitchText = document.getElementById("authSwitchText");

// Report modal
const reportModal = document.getElementById("reportModal");
const closeModal = document.getElementById("closeModal");
const reportForm = document.getElementById("reportForm");
const itemType = document.getElementById("itemType");
const itemName = document.getElementById("itemName");
const itemCategory = document.getElementById("itemCategory");
const itemDescription = document.getElementById("itemDescription");
const itemLocation = document.getElementById("itemLocation");
const itemDate = document.getElementById("itemDate");
const itemImage = document.getElementById("itemImage");

// Toast
const toast = document.getElementById("toast");

// Admin dashboard
const adminDashboard = document.getElementById("adminDashboard");
const adminTotalItems = document.getElementById("adminTotalItems");
const lostItems = document.getElementById("lostItems");
const foundItems = document.getElementById("foundItems");
const activeItems = document.getElementById("activeItems");
const totalUsers = document.getElementById("totalUsers");
const itemsTable = document.getElementById("itemsTable");

// =========================================
// GLOBAL VARIABLES
// =========================================

let items = [];
let authMode = "login";

// =========================================
// AUTHENTICATION HELPERS
// =========================================

function getAuthHeaders() {
  const token = localStorage.getItem("campusfindToken");

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };
}

function requireLogin() {
  if (!localStorage.getItem("campusfindToken")) {
    showAuthModal("login");
    showToast("Please login to continue.");
    return false;
  }

  return true;
}

// =========================================
// AUTH MODAL
// =========================================

function showAuthModal(mode) {
  authMode = mode;
  updateAuthMode();
  authModal.style.display = "flex";
}

function hideAuthModal() {
  authModal.style.display = "none";
  authForm.reset();
}

function updateAuthMode() {
  if (authMode === "register") {
    authTitle.textContent = "Create Account";
    authSubmit.textContent = "Register";
    nameField.hidden = false;
    authName.required = true;

    authSwitchText.innerHTML =
      'Already have an account? <button type="button" id="switchAuth">Login</button>';
  } else {
    authTitle.textContent = "Welcome Back";
    authSubmit.textContent = "Login";
    nameField.hidden = true;
    authName.required = false;

    authSwitchText.innerHTML =
      'Don\'t have an account? <button type="button" id="switchAuth">Register</button>';
  }
}

loginBtn.addEventListener("click", () => {
  showAuthModal("login");
});

registerBtn.addEventListener("click", () => {
  showAuthModal("register");
});

closeAuthModal.addEventListener("click", hideAuthModal);

authSwitchText.addEventListener("click", (event) => {
  if (event.target.id === "switchAuth") {
    authMode = authMode === "login" ? "register" : "login";
    updateAuthMode();
  }
});

authModal.addEventListener("click", (event) => {
  if (event.target === authModal) {
    hideAuthModal();
  }
});

// =========================================
// LOGIN AND REGISTER
// =========================================

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = authEmail.value.trim();
  const password = authPassword.value;

  const endpoint =
    authMode === "register"
      ? `${AUTH_URL}/register`
      : `${AUTH_URL}/login`;

  const payload = { email, password };

  if (authMode === "register") {
    payload.name = authName.value.trim();
  }

  try {
    authSubmit.disabled = true;
    authSubmit.textContent = "Please wait...";

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Authentication failed");
    }

    if (authMode === "register") {
      showToast("Registration successful! Please login.");

      authMode = "login";
      updateAuthMode();
      authPassword.value = "";
      return;
    }

    localStorage.setItem("campusfindToken", result.token);
    localStorage.setItem("campusfindUser", JSON.stringify(result.user));

    hideAuthModal();
    updateNavbar();

    showToast("Login successful! Welcome to CampusFind.");

    await loadItems();

  } catch (error) {
    console.error("Authentication error:", error);
    showToast(error.message);

  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent =
      authMode === "register" ? "Register" : "Login";
  }
});

// =========================================
// NAVBAR UPDATE
// =========================================

function updateNavbar() {
  const savedUser = localStorage.getItem("campusfindUser");

  if (!savedUser) {
    loginBtn.hidden = false;
    registerBtn.hidden = false;
    userInfo.hidden = true;

    adminDashboardBtn.hidden = true;
    myReportsBtn.hidden = true;

    adminDashboard.hidden = true;
    myReportsSection.hidden = true;

    return;
  }

  try {
    const user = JSON.parse(savedUser);

    loginBtn.hidden = true;
    registerBtn.hidden = true;
    userInfo.hidden = false;

    loggedInUser.textContent = user.name || user.email || "User";

    myReportsBtn.hidden = false;

    if (user.role === "admin") {
      adminDashboardBtn.hidden = false;
    } else {
      adminDashboardBtn.hidden = true;
      adminDashboard.hidden = true;
    }

  } catch (error) {
    console.error("User information error:", error);
    logout();
  }
}

// =========================================
// LOGOUT
// =========================================

function logout() {
  localStorage.removeItem("campusfindToken");
  localStorage.removeItem("campusfindUser");

  adminDashboard.hidden = true;
  myReportsSection.hidden = true;
  myReportsGrid.innerHTML = "";

  updateNavbar();

  showToast("Logged out successfully.");
}

logoutBtn.addEventListener("click", logout);

// =========================================
// ADMIN DASHBOARD IN SAME WEBSITE
// =========================================

adminDashboardBtn.addEventListener("click", async () => {
  const savedUser = localStorage.getItem("campusfindUser");

  if (!savedUser) {
    showToast("Please login first.");
    return;
  }

  const user = JSON.parse(savedUser);

  if (user.role !== "admin") {
    showToast("Admin access only.");
    return;
  }

  adminDashboard.hidden = false;

  adminDashboard.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  await loadAdminStats();
  await loadAdminItems();
});

// Load admin statistics
async function loadAdminStats() {
  try {
    const response = await fetch(`${ADMIN_URL}/stats`, {
      headers: getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load statistics");
    }

    adminTotalItems.textContent = data.totalItems ?? 0;
    lostItems.textContent = data.lostItems ?? 0;
    foundItems.textContent = data.foundItems ?? 0;
    activeItems.textContent = data.activeItems ?? 0;
    totalUsers.textContent = data.totalUsers ?? 0;

  } catch (error) {
    console.error("Admin statistics error:", error);
    showToast(error.message);
  }
}

// Load admin item table
async function loadAdminItems() {
  try {
    const response = await fetch(`${ADMIN_URL}/items`, {
      headers: getAuthHeaders()
    });

    const adminItems = await response.json();

    if (!response.ok) {
      throw new Error(adminItems.message || "Unable to load admin items");
    }

    if (!Array.isArray(adminItems) || adminItems.length === 0) {
      itemsTable.innerHTML = `
        <tr>
          <td colspan="6">No items found.</td>
        </tr>
      `;
      return;
    }

    itemsTable.innerHTML = adminItems.map(item => `
      <tr>
        <td>${escapeHTML(item.name)}</td>
        <td>${escapeHTML(item.type)}</td>
        <td>${escapeHTML(item.category)}</td>
        <td>${escapeHTML(item.location)}</td>
        <td>${escapeHTML(item.status)}</td>
        <td>
          ${item.date
            ? new Date(item.date).toLocaleDateString()
            : "N/A"}
        </td>
      </tr>
    `).join("");

  } catch (error) {
    console.error("Admin items error:", error);

    itemsTable.innerHTML = `
      <tr>
        <td colspan="6">${escapeHTML(error.message)}</td>
      </tr>
    `;
  }
}

// =========================================
// MY REPORTS DASHBOARD
// =========================================

// Open My Reports
myReportsBtn.addEventListener("click", async () => {
  if (!requireLogin()) return;

  myReportsSection.hidden = false;

  myReportsSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  await loadMyReports();
});

// Load reports belonging to logged-in user
async function loadMyReports() {
  try {
    const response = await fetch(`${API_URL}/my-reports`, {
      method: "GET",
      headers: getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load your reports");
    }

    renderMyReports(Array.isArray(data) ? data : []);

  } catch (error) {
    console.error("My Reports error:", error);

    myReportsGrid.innerHTML = "";
    myReportsEmpty.hidden = false;

    showToast(error.message);
  }
}

// Display reports
function renderMyReports(reports) {
  myReportsGrid.innerHTML = "";

  if (!reports.length) {
    myReportsEmpty.hidden = false;
    return;
  }

  myReportsEmpty.hidden = true;

  myReportsGrid.innerHTML = reports.map(item => {
    const imageHTML = item.image
      ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">`
      : `<span>📦</span>`;

    return `
      <div class="item-card">

        <div class="item-image">
          ${imageHTML}
        </div>

        <div class="item-body">

          <div class="item-badges">
            <span class="badge">${escapeHTML(item.type)}</span>
            <span class="badge">${escapeHTML(item.category)}</span>
          </div>

          <h3>${escapeHTML(item.name)}</h3>

          <p class="item-description">
            ${escapeHTML(item.description)}
          </p>

          <div class="item-meta">
            <span>📍 ${escapeHTML(item.location)}</span>

            <span>
              📅 ${item.date
                ? new Date(item.date).toLocaleDateString()
                : "Date not available"}
            </span>
          </div>

          <div class="item-footer">
            <span class="badge">
              Status: ${escapeHTML(item.status || "Active")}
            </span>
          </div>

        </div>
      </div>
    `;
  }).join("");
}

// =========================================
// UPDATE PUBLIC LOST / FOUND COUNTERS
// =========================================

function updatePublicStats() {
  const publicLostItems = document.getElementById("publicLostItems");
  const publicFoundItems = document.getElementById("publicFoundItems");

  const lostCount = items.filter(item =>
    String(item.type || "").toLowerCase() === "lost"
  ).length;

  const foundCount = items.filter(item =>
    String(item.type || "").toLowerCase() === "found"
  ).length;

  if (totalItems) {
    totalItems.textContent = items.length;
  }

  if (publicLostItems) {
    publicLostItems.textContent = lostCount;
  }

  if (publicFoundItems) {
    publicFoundItems.textContent = foundCount;
  }
}

// =========================================
// LOAD ITEMS FROM MONGODB
// =========================================

async function loadItems() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load items");
    }

    items = Array.isArray(data) ? data : [];

    updatePublicStats();
    renderItems();

  } catch (error) {
    console.error("Loading items error:", error);

    itemsGrid.innerHTML = "";
    emptyState.hidden = false;

    showToast("Unable to load items. Please check the server.");
  }
}

// =========================================
// SEARCH AND FILTER ITEMS
// =========================================

searchInput.addEventListener("input", renderItems);
categoryFilter.addEventListener("change", renderItems);
typeFilter.addEventListener("change", renderItems);

function renderItems() {
  const searchText = searchInput.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value.toLowerCase();
  const selectedType = typeFilter.value.toLowerCase();

  const filteredItems = items.filter(item => {
    const matchesSearch =
      String(item.name || "").toLowerCase().includes(searchText) ||
      String(item.description || "").toLowerCase().includes(searchText) ||
      String(item.location || "").toLowerCase().includes(searchText);

    const matchesCategory =
      !selectedCategory ||
      String(item.category || "").toLowerCase() === selectedCategory;

    const matchesType =
      !selectedType ||
      String(item.type || "").toLowerCase() === selectedType;

    return matchesSearch && matchesCategory && matchesType;
  });

  resultCount.textContent =
    `Showing ${filteredItems.length} of ${items.length} items`;

  itemsGrid.innerHTML = "";

  if (filteredItems.length === 0) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  itemsGrid.innerHTML = filteredItems.map(item => {
    const imageHTML = item.image
      ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">`
      : `<span>📦</span>`;

    return `
      <div class="item-card">
        <div class="item-image">
          ${imageHTML}
        </div>

        <div class="item-body">
          <div class="item-badges">
            <span class="badge">
              ${escapeHTML(item.type)}
            </span>

            <span class="badge">
              ${escapeHTML(item.category)}
            </span>
          </div>

          <h3>${escapeHTML(item.name)}</h3>

          <p class="item-description">
            ${escapeHTML(item.description)}
          </p>

          <div class="item-meta">
            <span>📍 ${escapeHTML(item.location)}</span>

            <span>
              📅 ${item.date
                ? new Date(item.date).toLocaleDateString()
                : "Date not available"}
            </span>

            <span>● ${escapeHTML(item.status || "Active")}</span>
          </div>

          <div class="item-footer">
            <span class="badge">
              ${escapeHTML(item.status || "Active")}
            </span>

            <button
              type="button"
              data-item-id="${escapeHTML(item._id)}"
              class="view-item-btn">
              View Details
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// =========================================
// VIEW ITEM DETAILS
// =========================================

itemsGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".view-item-btn");

  if (!button) return;

  const itemId = button.dataset.itemId;

  const item = items.find(
    currentItem => String(currentItem._id) === String(itemId)
  );

  if (!item) return;

  const details =
    `Item: ${item.name}\n` +
    `Type: ${item.type}\n` +
    `Category: ${item.category}\n` +
    `Description: ${item.description}\n` +
    `Location: ${item.location}\n` +
    `Status: ${item.status}`;

  alert(details);

  const currentStatus = String(item.status || "").toLowerCase();

  if (currentStatus === "recovered" || currentStatus === "claimed") {
    showToast("This item is already completed.");
    return;
  }

  const isFound = String(item.type || "").toLowerCase() === "found";

  const newStatus = isFound ? "Claimed" : "Recovered";

  const message = isFound
    ? "Have you claimed this found item?"
    : "Have you recovered this lost item?";

  if (confirm(message)) {
    updateItemStatus(item._id, newStatus);
  }
});

// =========================================
// UPDATE ITEM STATUS
// =========================================

async function updateItemStatus(itemId, newStatus) {
  if (!requireLogin()) return;

  try {
    const response = await fetch(`${API_URL}/${itemId}/status`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        status: newStatus
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to update item");
    }

    if (result.item) {
      items = items.map(item =>
        item._id === itemId ? result.item : item
      );
    } else {
      items = items.map(item =>
        item._id === itemId
          ? { ...item, status: newStatus }
          : item
      );
    }

    updatePublicStats();
    renderItems();

    if (!myReportsSection.hidden) {
      await loadMyReports();
    }

    showToast("Item status updated successfully.");

  } catch (error) {
    console.error("Status update error:", error);
    showToast(error.message);
  }
}

// =========================================
// REPORT ITEM MODAL
// =========================================

function openReportModal() {
  if (!requireLogin()) return;

  reportModal.style.display = "flex";
}

function hideReportModal() {
  reportModal.style.display = "none";
  reportForm.reset();
}

reportBtn.addEventListener("click", openReportModal);
heroReportBtn.addEventListener("click", openReportModal);
closeModal.addEventListener("click", hideReportModal);

reportModal.addEventListener("click", (event) => {
  if (event.target === reportModal) {
    hideReportModal();
  }
});

// =========================================
// IMAGE TO BASE64
// =========================================

function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select a valid image."));
      return;
    }

    if (file.size > 1024 * 1024) {
      reject(new Error("Image size must be less than 1 MB."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read image."));

    reader.readAsDataURL(file);
  });
}

// =========================================
// SUBMIT REPORT
// =========================================

reportForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!requireLogin()) return;

  try {
    const image = await readImage(itemImage.files[0]);

    const payload = {
      name: itemName.value.trim(),
      type: itemType.value,
      category: itemCategory.value,
      description: itemDescription.value.trim(),
      location: itemLocation.value.trim(),
      date: itemDate.value,
      image
    };

    const response = await fetch(API_URL, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to report item");
    }

    if (result.item) {
      items.unshift(result.item);
    } else {
      await loadItems();
    }

    updatePublicStats();
    renderItems();
    hideReportModal();

    if (!myReportsSection.hidden) {
      await loadMyReports();
    }

    if (!adminDashboard.hidden) {
      await loadAdminStats();
      await loadAdminItems();
    }

    showToast("Item reported successfully!");

  } catch (error) {
    console.error("Report error:", error);
    showToast(error.message);
  }
});

// =========================================
// ESCAPE HTML - SECURITY
// =========================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// =========================================
// TOAST MESSAGE
// =========================================

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// =========================================
// SET DEFAULT DATE
// =========================================

if (itemDate) {
  const today = new Date();

  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];

  itemDate.value = localDate;
}

// =========================================
// INITIALIZE WEBSITE
// =========================================

updateAuthMode();
updateNavbar();
loadItems();
