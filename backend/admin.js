
const API_URL = "http://localhost:5000";

// Get saved login token
const token = localStorage.getItem("campusfindToken");

// Check login
if (!token) {
  alert("Please login first!");
  window.location.href = "index.html";
}

// API headers
const headers = {
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json"
};

// Load dashboard statistics
async function loadStats() {
  try {
    const response = await fetch(`${API_URL}/api/admin/stats`, {
      headers
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load statistics");
    }

    document.getElementById("totalItems").textContent = data.totalItems;
    document.getElementById("lostItems").textContent = data.lostItems;
    document.getElementById("foundItems").textContent = data.foundItems;
    document.getElementById("activeItems").textContent = data.activeItems;
    document.getElementById("totalUsers").textContent = data.totalUsers;

  } catch (error) {
    console.error("Statistics error:", error);
    alert(error.message);
  }
}

// Load all reported items
async function loadItems() {
  const table = document.getElementById("itemsTable");

  try {
    const response = await fetch(`${API_URL}/api/admin/items`, {
      headers
    });

    const items = await response.json();

    if (!response.ok) {
      throw new Error(items.message || "Unable to load items");
    }

    if (items.length === 0) {
      table.innerHTML = `
        <tr>
          <td colspan="6">No items found.</td>
        </tr>
      `;
      return;
    }

    table.innerHTML = items.map(item => `
      <tr>
        <td>${escapeHTML(item.name)}</td>
        <td>${escapeHTML(item.type)}</td>
        <td>${escapeHTML(item.category)}</td>
        <td>${escapeHTML(item.location)}</td>
        <td>${escapeHTML(item.status)}</td>
        <td>${item.date ? new Date(item.date).toLocaleDateString() : "N/A"}</td>
      </tr>
    `).join("");

  } catch (error) {
    console.error("Items error:", error);
    table.innerHTML = `
      <tr>
        <td colspan="6">${escapeHTML(error.message)}</td>
      </tr>
    `;
  }
}

// Safely display database text
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("campusfindToken");
  localStorage.removeItem("campusfindUser");
  window.location.href = "index.html";
});

// Start dashboard
loadStats();
loadItems();
