// ==========================================================================
// MENU CONFIGURATION (Based on Saavi's Food Menu Photo)
// ==========================================================================
const MENU_ITEMS = [
  // Idli, Vada, Appe
  { id: "idli", name: "Idli", price: 35, category: "idli-vada" },
  { id: "mendu-vada", name: "Mendu Vada", price: 35, category: "idli-vada" },
  { id: "thatte-idli", name: "Thatte Idli", price: 35, category: "idli-vada" },
  { id: "daal-vada", name: "Daal Vada", price: 35, category: "idli-vada" },
  { id: "appe", name: "Appe", price: 35, category: "idli-vada" },

  // Utappa Special
  { id: "sada-utappa", name: "Sada Utappa", price: 30, category: "utappa" },
  { id: "cheese-sada-utappa", name: "Cheese Sada Utappa", price: 55, category: "utappa" },
  { id: "onion-utappa", name: "Onion Utappa", price: 50, category: "utappa" },
  { id: "cheese-onion-utappa", name: "Cheese Onion Utappa", price: 75, category: "utappa" },
  { id: "tomato-utappa", name: "Tomato Utappa", price: 50, category: "utappa" },
  { id: "cheese-tomato-utappa", name: "Cheese Tomato Utappa", price: 75, category: "utappa" },
  { id: "masala-utappa", name: "Masala Utappa", price: 70, category: "utappa" },
  { id: "cheese-masala-utappa", name: "Cheese Masala Utappa", price: 95, category: "utappa" },

  // Dosa Special
  { id: "sada-dosa", name: "Sada Dosa", price: 30, category: "dosa" },
  { id: "cheese-sada-dosa", name: "Cheese Sada Dosa", price: 55, category: "dosa" },
  { id: "masala-dosa", name: "Masala Dosa", price: 40, category: "dosa" },
  { id: "cheese-masala-dosa", name: "Cheese Masala Dosa", price: 65, category: "dosa" },
  { id: "mysore-masala-dosa", name: "Mysore Masala Dosa", price: 50, category: "dosa" },
  { id: "cheese-mysore-dosa", name: "Cheese Mysore Masala Dosa", price: 75, category: "dosa" },
  { id: "cheese-chilli-dosa", name: "Cheese Chilli Dosa", price: 60, category: "dosa" },
  { id: "cheese-corn-chilli-dosa", name: "Cheese Corn Chilli Dosa", price: 70, category: "dosa" }
];

// ==========================================================================
// APPLICATION STATE
// ==========================================================================
let state = {
  cart: {}, // Format: { item_id: quantity }
  orders: [], // Array of placed orders
  activeCategory: "all",
  searchQuery: "",
  theme: "light",
  currentDateString: ""
};

// Chart instances
let topItemsChartInstance = null;
let hourlySalesChartInstance = null;

// ==========================================================================
// CORE INITIALIZATION & STATE PERSISTENCE
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  // Set Date
  const today = new Date();
  state.currentDateString = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  document.getElementById("current-date").textContent = today.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  // Load orders and theme from local storage
  loadFromLocalStorage();

  // Setup Event Listeners
  setupEventListeners();

  // Initial Renders
  renderMenu();
  renderCart();
  updateDashboard();
  initCharts();
}

function saveToLocalStorage() {
  localStorage.setItem("saavis_pos_orders", JSON.stringify(state.orders));
  localStorage.setItem("saavis_pos_theme", state.theme);
}

function loadFromLocalStorage() {
  const savedOrders = localStorage.getItem("saavis_pos_orders");
  if (savedOrders) {
    state.orders = JSON.parse(savedOrders);
  }

  const savedTheme = localStorage.getItem("saavis_pos_theme");
  if (savedTheme) {
    state.theme = savedTheme;
    document.documentElement.setAttribute("data-theme", state.theme);
    updateThemeUI();
  }
}

// ==========================================================================
// EVENT LISTENERS & UI NAVIGATION
// ==========================================================================
function setupEventListeners() {
  // View/Tab switching
  const tabPos = document.getElementById("tab-pos");
  const tabStatus = document.getElementById("tab-status");
  const tabDashboard = document.getElementById("tab-dashboard");

  const posSection = document.getElementById("pos-section");
  const statusSection = document.getElementById("status-section");
  const dashboardSection = document.getElementById("dashboard-section");

  const tabs = [tabPos, tabStatus, tabDashboard];
  const sections = [posSection, statusSection, dashboardSection];

  function switchTab(activeTab, activeSection) {
    tabs.forEach(t => t.classList.remove("active"));
    sections.forEach(s => s.classList.remove("active"));
    activeTab.classList.add("active");
    activeSection.classList.add("active");
  }

  tabPos.addEventListener("click", () => {
    switchTab(tabPos, posSection);
  });

  tabStatus.addEventListener("click", () => {
    switchTab(tabStatus, statusSection);
    renderActiveOrders();
  });

  tabDashboard.addEventListener("click", () => {
    switchTab(tabDashboard, dashboardSection);
    // Refresh graphs
    setTimeout(() => {
      updateChartsData();
    }, 100);
  });

  // Refresh graphs
  setTimeout(() => {
    updateChartsData();
  }, 100);
};

// Theme Toggle
document.getElementById("theme-toggle-btn").addEventListener("click", toggleTheme);

// Category Filtering
const categoryContainer = document.getElementById("menu-categories");
categoryContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("filter-btn")) {
    // Update active state in UI
    categoryContainer.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    e.target.classList.add("active");

    // Update state and rerender
    state.activeCategory = e.target.dataset.category;
    renderMenu();
  }
});

// Search Filtering
const searchInput = document.getElementById("menu-search-input");
const searchClear = document.getElementById("search-clear-btn");

searchInput.addEventListener("input", (e) => {
  state.searchQuery = e.target.value.toLowerCase().trim();
  if (state.searchQuery.length > 0) {
    searchClear.classList.remove("hidden");
  } else {
    searchClear.classList.add("hidden");
  }
  renderMenu();
});

searchClear.addEventListener("click", () => {
  searchInput.value = "";
  state.searchQuery = "";
  searchClear.classList.add("hidden");
  renderMenu();
  searchInput.focus();
});

// Order Log Search
const logSearchInput = document.getElementById("log-search-input");
logSearchInput.addEventListener("input", (e) => {
  renderOrderLog(e.target.value.toLowerCase().trim());
});

// POS Actions
document.getElementById("clear-cart-btn").addEventListener("click", clearCart);
document.getElementById("place-order-btn").addEventListener("click", handleCheckout);

// Modal Actions
document.getElementById("modal-close-btn").addEventListener("click", hideReceiptModal);
document.getElementById("modal-done-btn").addEventListener("click", hideReceiptModal);
document.getElementById("modal-print-btn").addEventListener("click", () => window.print());

// Dashboard Action buttons
document.getElementById("export-csv-btn").addEventListener("click", exportCSV);
document.getElementById("reset-day-btn").addEventListener("click", resetDay);


// Theme logic
function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", state.theme);
  saveToLocalStorage();
  updateThemeUI();
}

function updateThemeUI() {
  const sunIcon = document.getElementById("theme-icon-sun");
  const moonIcon = document.getElementById("theme-icon-moon");
  if (state.theme === "light") {
    sunIcon.classList.remove("hidden");
    moonIcon.classList.add("hidden");
  } else {
    sunIcon.classList.add("hidden");
    moonIcon.classList.remove("hidden");
  }
}

// ==========================================================================
// POS CART OPERATIONS
// ==========================================================================
function addToCart(itemId) {
  if (state.cart[itemId]) {
    state.cart[itemId]++;
  } else {
    state.cart[itemId] = 1;
  }
  renderMenu();
  renderCart();
}

function decreaseCart(itemId) {
  if (state.cart[itemId]) {
    state.cart[itemId]--;
    if (state.cart[itemId] <= 0) {
      delete state.cart[itemId];
    }
  }
  renderMenu();
  renderCart();
}

function updateCartQuantity(itemId, quantity) {
  if (quantity <= 0) {
    delete state.cart[itemId];
  } else {
    state.cart[itemId] = quantity;
  }
  renderMenu();
  renderCart();
}

function clearCart() {
  state.cart = {};
  // Reset inputs
  document.getElementById("customer-name").value = "";
  document.getElementById("table-no").value = "";
  renderMenu();
  renderCart();
}

// ==========================================================================
// RENDERERS (POS MENU GRID & CART SIDEBAR)
// ==========================================================================
function renderMenu() {
  const gridContainer = document.getElementById("menu-grid-container");
  gridContainer.innerHTML = "";

  // Filter items
  const filteredItems = MENU_ITEMS.filter(item => {
    const matchesCategory = state.activeCategory === "all" || item.category === state.activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(state.searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filteredItems.length === 0) {
    gridContainer.innerHTML = `
      <div class="empty-cart-state" style="grid-column: 1 / -1; padding: 40px;">
        <p>No menu items match your search.</p>
      </div>
    `;
    return;
  }

  filteredItems.forEach(item => {
    const inCartQty = state.cart[item.id] || 0;
    const cardEl = document.createElement("div");
    cardEl.className = `menu-card ${inCartQty > 0 ? "in-cart" : ""}`;

    // Category tag style class
    let categoryDisplay = "";
    if (item.category === "idli-vada") categoryDisplay = "Idli / Vada";
    else if (item.category === "utappa") categoryDisplay = "Utappa";
    else if (item.category === "dosa") categoryDisplay = "Dosa";

    cardEl.innerHTML = `
      <div class="card-top">
        <h3 class="card-title">${item.name}</h3>
        <span class="category-tag tag-${item.category}">${categoryDisplay}</span>
      </div>
      <div class="card-bottom">
        <span class="card-price">₹${item.price}</span>
        <div class="card-action-container">
          ${inCartQty > 0 ? `
            <div class="qty-control">
              <button class="qty-btn" onclick="decreaseCart('${item.id}')">−</button>
              <span class="qty-val">${inCartQty}</span>
              <button class="qty-btn" onclick="addToCart('${item.id}')">+</button>
            </div>
          ` : `
            <button class="card-btn" onclick="addToCart('${item.id}')">
              <span>Add</span>
              <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="3" fill="none">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
          `}
        </div>
      </div>
    `;
    gridContainer.appendChild(cardEl);
  });
}

function renderCart() {
  const nextNumber = state.orders.length + 1001;
  const nextOrderId = `SF-${nextNumber}`;
  document.getElementById("cart-next-order-id").textContent = `#${nextOrderId}`;

  const cartContainer = document.getElementById("cart-items-container");
  cartContainer.innerHTML = "";

  const cartKeys = Object.keys(state.cart);

  if (cartKeys.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart-state">
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-dasharray="4" stroke-width="1.5" fill="none">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <p>Cart is empty. Select items to add.</p>
      </div>
    `;
    document.getElementById("cart-subtotal").textContent = "₹0";
    document.getElementById("cart-total").textContent = "₹0";
    document.getElementById("place-order-btn").disabled = true;
    return;
  }

  let totalAmount = 0;

  cartKeys.forEach(itemId => {
    const item = MENU_ITEMS.find(m => m.id === itemId);
    const qty = state.cart[itemId];
    const subtotal = item.price * qty;
    totalAmount += subtotal;

    const row = document.createElement("div");
    row.className = "cart-item-row";
    row.innerHTML = `
      <div class="item-details">
        <div class="item-name">${item.name}</div>
        <div class="item-meta">₹${item.price} x ${qty}</div>
      </div>
      <div class="item-controls-price">
        <div class="cart-qty-control">
          <button class="cart-qty-btn" onclick="decreaseCart('${itemId}')">−</button>
          <span class="cart-qty-val">${qty}</span>
          <button class="cart-qty-btn" onclick="addToCart('${itemId}')">+</button>
        </div>
        <div class="item-subtotal">₹${subtotal}</div>
      </div>
    `;
    cartContainer.appendChild(row);
  });

  document.getElementById("cart-subtotal").textContent = `₹${totalAmount}`;
  document.getElementById("cart-total").textContent = `₹${totalAmount}`;
  document.getElementById("place-order-btn").disabled = false;
}

// ==========================================================================
// CHECKOUT & PRINT RECEIPT FLOW
// ==========================================================================
function handleCheckout() {
  const customerName = document.getElementById("customer-name").value.trim() || "Walk-in Customer";
  const tableNo = document.getElementById("table-no").value.trim() || "General";
  const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;

  // Calculate Totals
  let orderItems = [];
  let totalAmount = 0;

  Object.keys(state.cart).forEach(itemId => {
    const menuInfo = MENU_ITEMS.find(m => m.id === itemId);
    const qty = state.cart[itemId];
    const subtotal = menuInfo.price * qty;

    orderItems.push({
      id: itemId,
      name: menuInfo.name,
      price: menuInfo.price,
      quantity: qty,
      subtotal: subtotal
    });
    totalAmount += subtotal;
  });

  if (orderItems.length === 0) return;

  const now = new Date();
  const timeString = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false });
  const dateString = now.toISOString().split("T")[0]; // YYYY-MM-DD

  // Unique Order Number
  const nextNumber = state.orders.length + 1001;
  const orderId = `SF-${nextNumber}`;

  // Complete Order Model
  const newOrder = {
    id: orderId,
    time: timeString,
    date: dateString,
    customerName: customerName,
    tableNo: tableNo,
    items: orderItems,
    total: totalAmount,
    paymentMethod: paymentMethod,
    status: "Preparing",
    timestamp: now.getTime()
  };

  // Push to State & Save
  state.orders.push(newOrder);
  saveToLocalStorage();

  // Show Toast
  showToast(`Order ${orderId} placed successfully!`, "success");

  // Show Invoice Modal
  displayReceipt(newOrder);

  // Clear POS Card Inputs & Cart state
  clearCart();

  // Refresh Dashboard
  updateDashboard();
  updateChartsData();
}

function displayReceipt(order) {
  // Populate elements
  const timeFormatted = new Date(order.timestamp).toLocaleString("en-US", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });

  document.getElementById("rec-datetime").textContent = timeFormatted;
  document.getElementById("rec-invoice-no").textContent = `#${order.id}`;
  document.getElementById("rec-customer").textContent = order.customerName;
  document.getElementById("rec-table-token").textContent = order.tableNo;
  document.getElementById("rec-payment").textContent = order.paymentMethod;
  document.getElementById("rec-subtotal").textContent = `₹${order.total}.00`;
  document.getElementById("rec-grandtotal").textContent = `₹${order.total}.00`;

  // Populate items
  const tbody = document.getElementById("rec-items-tbody");
  tbody.innerHTML = "";
  order.items.forEach(item => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="text-left">${item.name}</td>
      <td class="text-center">${item.quantity}</td>
      <td class="text-right">₹${item.price}</td>
      <td class="text-right">₹${item.subtotal}</td>
    `;
    tbody.appendChild(tr);
  });

  // Open modal window
  document.getElementById("receipt-modal").classList.remove("hidden");
}

function hideReceiptModal() {
  document.getElementById("receipt-modal").classList.add("hidden");
}

function reprintInvoice(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (order) {
    displayReceipt(order);
  } else {
    showToast("Invoice not found!", "danger");
  }
}

// ==========================================================================
// SALES DASHBOARD ANALYTICS & LOG
// ==========================================================================
function updateDashboard() {
  // Filter today's sales
  const todayDateStr = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  const todayOrders = state.orders.filter(order => order.date === todayDateStr);

  let totalRevenue = 0;
  let countOrders = todayOrders.length;
  let upiAmt = 0;
  let cashAmt = 0;
  let cardAmt = 0;

  let prepCount = 0;
  let readyCount = 0;

  todayOrders.forEach(o => {
    totalRevenue += o.total;
    if (o.paymentMethod === "UPI") upiAmt += o.total;
    else if (o.paymentMethod === "Cash") cashAmt += o.total;
    else if (o.paymentMethod === "Card") cardAmt += o.total;

    // Default status if not set
    if (!o.status) o.status = "Preparing";
    if (o.status === "Preparing") prepCount++;
    else if (o.status === "Ready") readyCount++;
  });

  let averageBill = countOrders > 0 ? Math.round(totalRevenue / countOrders) : 0;

  // Update DOM elements on header & dashboard
  document.getElementById("header-revenue").textContent = `₹${totalRevenue}`;
  document.getElementById("header-orders").textContent = countOrders;
  document.getElementById("dash-total-revenue").textContent = `₹${totalRevenue}`;
  document.getElementById("dash-total-orders").textContent = countOrders;
  document.getElementById("dash-avg-bill").textContent = `₹${averageBill}`;

  document.getElementById("prep-count").textContent = prepCount;
  document.getElementById("ready-count").textContent = readyCount;

  // Render preparation tracker queue
  renderActiveOrders();

  // Updates trending messages
  document.getElementById("revenue-growth").textContent = `${countOrders} transaction${countOrders !== 1 ? "s" : ""} today`;
  document.getElementById("orders-average").textContent = countOrders > 0 ? "Serving efficiently" : "Waiting for first order";

  // Calculate payment percentage bars
  let upiPct = 0;
  let cashPct = 0;
  let cardPct = 0;

  if (totalRevenue > 0) {
    upiPct = Math.round((upiAmt / totalRevenue) * 100);
    cashPct = Math.round((cashAmt / totalRevenue) * 100);
    cardPct = 100 - (upiPct + cashPct); // avoid rounding gap
    if (cardPct < 0) cardPct = 0;
  }

  document.getElementById("ratio-bar-upi").style.width = `${upiPct}%`;
  document.getElementById("ratio-bar-cash").style.width = `${cashPct}%`;
  document.getElementById("ratio-bar-card").style.width = `${cardPct}%`;

  document.getElementById("ratio-val-upi").textContent = `${upiPct}%`;
  document.getElementById("ratio-val-cash").textContent = `${cashPct}%`;
  document.getElementById("ratio-val-card").textContent = `${cardPct}%`;

  // Render Table Log
  renderOrderLog();
}

function renderOrderLog(query = "") {
  const todayDateStr = new Date().toISOString().split("T")[0];
  const tbody = document.getElementById("order-log-table-body");
  const noOrdersState = document.getElementById("no-orders-state");

  tbody.innerHTML = "";

  // Filter orders by date & text query
  const displayOrders = state.orders.filter(order => {
    const isToday = order.date === todayDateStr;
    if (!isToday) return false;

    if (query === "") return true;

    const matchesId = order.id.toLowerCase().includes(query);
    const matchesCust = order.customerName.toLowerCase().includes(query);
    const matchesTable = order.tableNo.toLowerCase().includes(query);
    const matchesItems = order.items.some(it => it.name.toLowerCase().includes(query));

    return matchesId || matchesCust || matchesTable || matchesItems;
  });

  // Sort newest first
  displayOrders.sort((a, b) => b.timestamp - a.timestamp);

  if (displayOrders.length === 0) {
    noOrdersState.classList.remove("hidden");
    return;
  }

  noOrdersState.classList.add("hidden");

  displayOrders.forEach(order => {
    const tr = document.createElement("tr");

    // Format ordered items list
    let itemsMarkup = `<ul class="ordered-items-list">`;
    order.items.forEach(it => {
      itemsMarkup += `<li>${it.name} <span class="text-secondary">(x${it.quantity})</span></li>`;
    });
    itemsMarkup += `</ul>`;

    // Payment badge class
    let payClass = "pay-upi";
    if (order.paymentMethod === "Cash") payClass = "pay-cash";
    else if (order.paymentMethod === "Card") payClass = "pay-card";

    // Status badge class
    if (!order.status) order.status = "Preparing";
    let statusClass = "status-preparing";
    if (order.status === "Ready") statusClass = "status-ready";
    else if (order.status === "Delivered") statusClass = "status-delivered";

    tr.innerHTML = `
      <td>
        <span class="order-id-badge">${order.id}</span>
        <div class="order-time">${order.time}</div>
      </td>
      <td>
        <strong>${order.customerName}</strong>
        <div class="order-time">${order.tableNo}</div>
      </td>
      <td>${itemsMarkup}</td>
      <td class="text-right"><strong>₹${order.total}</strong></td>
      <td><span class="table-pay-badge ${payClass}">${order.paymentMethod}</span></td>
      <td>
        <div class="status-select-wrapper">
          <select class="status-table-select ${statusClass}" onchange="updateOrderStatus('${order.id}', this.value)">
            <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>🍳 Preparing</option>
            <option value="Ready" ${order.status === 'Ready' ? 'selected' : ''}>🔔 Ready</option>
            <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>✅ Delivered</option>
          </select>
        </div>
      </td>
      <td>
        <div class="table-action-btns">
          <button class="table-action-btn reprint-btn" onclick="reprintInvoice('${order.id}')" title="Print Invoice">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none">
              <polyline points="6 9 6 2 18 2 18 9"></polyline>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
              <rect x="6" y="14" width="12" height="8"></rect>
            </svg>
          </button>
          <button class="table-action-btn delete-btn" onclick="deleteOrder('${order.id}')" title="Cancel/Delete Order">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function deleteOrder(orderId) {
  if (confirm(`Are you sure you want to cancel and delete order ${orderId}?`)) {
    state.orders = state.orders.filter(o => o.id !== orderId);
    saveToLocalStorage();
    showToast(`Order ${orderId} has been deleted.`, "warning");

    // Refresh components
    updateDashboard();
    updateChartsData();
  }
}

function resetDay() {
  if (confirm("WARNING: This will archive/clear all orders for today and start a clean sales log. Do you want to continue?")) {
    state.orders = [];
    saveToLocalStorage();
    showToast("Sales log cleared. Ready for a new day!", "success");

    // Refresh components
    updateDashboard();
    updateChartsData();
  }
}

// ==========================================================================
// KITCHEN ORDER TRACKER (PREPARATION QUEUE)
// ==========================================================================
function renderActiveOrders() {
  const container = document.getElementById("active-orders-container");
  if (!container) return;

  const todayDateStr = new Date().toISOString().split("T")[0];

  // Filter for Preparing or Ready orders today
  const activeOrders = state.orders.filter(order =>
    order.date === todayDateStr &&
    (order.status === "Preparing" || order.status === "Ready" || !order.status)
  );

  // Sort by oldest first (first come first served)
  activeOrders.sort((a, b) => a.timestamp - b.timestamp);

  if (activeOrders.length === 0) {
    container.innerHTML = `
      <div class="no-active-orders-state">
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-dasharray="4" stroke-width="1.5" fill="none">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
        <p>No active orders in preparation. Ready for new tickets!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = "";

  activeOrders.forEach(order => {
    if (!order.status) order.status = "Preparing";

    const card = document.createElement("div");
    card.className = `active-order-card card-status-${order.status.toLowerCase()}`;

    let itemsMarkup = `<ul class="active-card-items">`;
    order.items.forEach(it => {
      itemsMarkup += `<li><strong>${it.quantity}x</strong> ${it.name}</li>`;
    });
    itemsMarkup += `</ul>`;

    let actionButton = "";
    if (order.status === "Preparing") {
      actionButton = `
        <button class="active-action-btn btn-to-ready" onclick="updateOrderStatus('${order.id}', 'Ready')">
          🍳 Preparing → 🔔 Ready
        </button>
        <button class="active-action-btn btn-to-delivered-secondary" onclick="updateOrderStatus('${order.id}', 'Delivered')">
          Delivered ✅
        </button>
      `;
    } else if (order.status === "Ready") {
      actionButton = `
        <button class="active-action-btn btn-to-delivered" onclick="updateOrderStatus('${order.id}', 'Delivered')">
          🔔 Ready → Delivered ✅
        </button>
      `;
    }

    card.innerHTML = `
      <div class="active-card-header">
        <span class="active-order-id">${order.id}</span>
        <span class="active-order-time">${order.time}</span>
      </div>
      <div class="active-card-body">
        <div class="active-cust-info">
          <h4>${order.customerName}</h4>
          <span class="active-table-badge">${order.tableNo}</span>
        </div>
        ${itemsMarkup}
        <div class="active-order-total">Total: ₹${order.total}</div>
      </div>
      <div class="active-card-actions">
        ${actionButton}
      </div>
    `;
    container.appendChild(card);
  });
}

function updateOrderStatus(orderId, newStatus) {
  const order = state.orders.find(o => o.id === orderId);
  if (order) {
    order.status = newStatus;
    saveToLocalStorage();

    let statusText = "Preparing";
    if (newStatus === "Ready") statusText = "Ready";
    else if (newStatus === "Delivered") statusText = "Delivered";

    showToast(`Order ${orderId} updated to ${statusText}!`, "success");

    // Refresh all components
    updateDashboard();
    updateChartsData();
  }
}

// ==========================================================================
// CHART.JS INTEGRATION
// ==========================================================================
function initCharts() {
  // Chart Colors based on themes
  const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#127832';
  const secondaryColor = getComputedStyle(document.documentElement).getPropertyValue('--secondary').trim() || '#D97706';
  const textPrimaryColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#0f2414';

  // 1. Top Items Chart (Horizontal Bar Chart)
  const ctxTop = document.getElementById('topItemsChart').getContext('2d');
  topItemsChartInstance = new Chart(ctxTop, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [{
        label: 'Quantity Sold',
        data: [],
        backgroundColor: primaryColor,
        borderRadius: 6,
        borderSkipped: false,
        barThickness: 16
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { precision: 0 }
        },
        y: {
          grid: { display: false }
        }
      }
    }
  });

  // 2. Hourly Sales Chart (Line Chart)
  const ctxHourly = document.getElementById('hourlySalesChart').getContext('2d');
  hourlySalesChartInstance = new Chart(ctxHourly, {
    type: 'line',
    data: {
      labels: ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00'],
      datasets: [{
        label: 'Sales (₹)',
        data: [0, 0, 0, 0, 0, 0, 0],
        borderColor: secondaryColor,
        backgroundColor: 'rgba(217, 119, 6, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: secondaryColor
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { grid: { display: false } },
        y: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { callback: value => '₹' + value }
        }
      }
    }
  });

  // Load actual numbers
  updateChartsData();
}

function updateChartsData() {
  if (!topItemsChartInstance || !hourlySalesChartInstance) return;

  const todayDateStr = new Date().toISOString().split("T")[0];
  const todayOrders = state.orders.filter(order => order.date === todayDateStr);

  // ----------------------------------------------------
  // Process 1: Top 5 Items
  // ----------------------------------------------------
  const itemCounts = {};
  todayOrders.forEach(order => {
    order.items.forEach(it => {
      itemCounts[it.name] = (itemCounts[it.name] || 0) + it.quantity;
    });
  });

  // Sort and pick top 5
  const sortedItems = Object.keys(itemCounts)
    .map(key => ({ name: key, count: itemCounts[key] }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const topLabels = sortedItems.map(x => x.name);
  const topData = sortedItems.map(x => x.count);

  // Fallback labels if empty
  if (topLabels.length === 0) {
    topItemsChartInstance.data.labels = ["No Data Yet"];
    topItemsChartInstance.data.datasets[0].data = [0];
  } else {
    topItemsChartInstance.data.labels = topLabels;
    topItemsChartInstance.data.datasets[0].data = topData;
  }

  // Update Theme Colors dynamically in chart configuration
  const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#127832';
  topItemsChartInstance.data.datasets[0].backgroundColor = primaryColor;
  topItemsChartInstance.update();

  // ----------------------------------------------------
  // Process 2: Hourly Sales Trend (9 AM to 9 PM)
  // ----------------------------------------------------
  // Setup 2-hour buckets
  const timeBuckets = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
  const bucketSales = new Array(timeBuckets.length).fill(0);

  todayOrders.forEach(order => {
    const hour = parseInt(order.time.split(':')[0], 10);
    // Find closest bucket index
    for (let i = 0; i < timeBuckets.length; i++) {
      const bucketHour = parseInt(timeBuckets[i].split(':')[0], 10);
      if (hour >= bucketHour && hour < bucketHour + 2) {
        bucketSales[i] += order.total;
        break;
      }
    }
  });

  hourlySalesChartInstance.data.labels = timeBuckets;
  hourlySalesChartInstance.data.datasets[0].data = bucketSales;

  const secondaryColor = getComputedStyle(document.documentElement).getPropertyValue('--secondary').trim() || '#D97706';
  hourlySalesChartInstance.data.datasets[0].borderColor = secondaryColor;
  hourlySalesChartInstance.data.datasets[0].pointBackgroundColor = secondaryColor;
  hourlySalesChartInstance.update();
}

// ==========================================================================
// DATA EXPORT UTILITIES (CSV DOWNLOAD)
// ==========================================================================
function exportCSV() {
  const todayDateStr = new Date().toISOString().split("T")[0];
  const todayOrders = state.orders.filter(order => order.date === todayDateStr);

  if (todayOrders.length === 0) {
    showToast("No sales records found for today to export!", "warning");
    return;
  }

  // Define Headers
  let csvContent = "Order ID,Time,Customer Name,Table No,Items Details,Total Amount (INR),Payment Mode\n";

  todayOrders.forEach(o => {
    // Format items string e.g. "Idli x2 | Dosa x1"
    const itemsFormatted = o.items.map(it => `${it.name} (x${it.quantity})`).join(" | ");

    // Standard CSV line escaping quotes
    const row = [
      o.id,
      o.time,
      `"${o.customerName.replace(/"/g, '""')}"`,
      `"${o.tableNo.replace(/"/g, '""')}"`,
      `"${itemsFormatted.replace(/"/g, '""')}"`,
      o.total,
      o.paymentMethod
    ].join(",");

    csvContent += row + "\n";
  });

  // Create Download URL & Link
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.setAttribute("href", url);
  link.setAttribute("download", `Saavi_Food_Sales_${todayDateStr}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast("CSV Sales report downloaded successfully!", "success");
}

// ==========================================================================
// TOAST NOTIFICATIONS UTILITY
// ==========================================================================
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  // Decide icon based on type
  let icon = `
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  `;
  if (type === "success") {
    icon = `
      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;
  } else if (type === "danger") {
    icon = `
      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    `;
  } else if (type === "warning") {
    icon = `
      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
        <line x1="12" y1="9" x2="12" y2="13"></line>
        <line x1="12" y1="17" x2="12.01" y2="17"></line>
      </svg>
    `;
  }

  toast.innerHTML = `
    ${icon}
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Auto remove toast after 3.5s
  setTimeout(() => {
    toast.style.animation = "fadeIn 0.3s ease reverse";
    setTimeout(() => {
      if (toast.parentNode === container) {
        container.removeChild(toast);
      }
    }, 300);
  }, 3500);
}
