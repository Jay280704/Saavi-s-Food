# 🍳 Saavi's Food - POS & Sales Dashboard

Welcome to **Saavi's Food POS & Sales Dashboard**—a modern, fast, and responsive client-side Point of Sale (POS) system designed specifically for a busy South Indian food joint (specializing in Dosas, Idlis, and Utappas). 

This application offers a unified interface for order entry, kitchen tracking, and live analytics, operating completely offline-first with local browser storage.

---

## ✨ Features

### 1. 🖥️ Interactive POS (Point of Sale)
* **Smooth Menu Grid**: Filter items instantly by category (Idli/Vada, Utappa, Dosa) or search by name.
* **Smart Cart**: Add, subtract, or edit item quantities with instant subtotal and total calculations.
* **Customer Info & Table Tracking**: Tag orders with optional customer names and table/token numbers.
* **Multi-Mode Payments**: Supports UPI (GPay/PhonePe), Cash, and Card payments.

### 2. 🍳 Kitchen Preparation Queue (Order Tracker)
* **Real-Time Preparation Flow**: Keep the kitchen synced with order states: `Preparing` ➡️ `Ready` ➡️ `Delivered`.
* **Visual Status Cards**: Color-coded cards indicating how long ago an order was placed, table details, and item breakdown.
* **First-Come-First-Serve**: Ordered tickets automatically sort chronologically to optimize service speed.

### 3. 📊 Sales Dashboard & Analytics
* **Live KPI Badges**: View today's **Total Revenue**, **Total Orders**, and **Average Order Value (AOV)** at a glance.
* **Payment Mode Split**: Interactive visual ratio bars showing the percentage share of UPI, Cash, and Card transactions.
* **Dynamic Charts (Chart.js)**:
  * **Top Selling Items**: Bar chart representing sales volume per item.
  * **Hourly Sales Volume**: Line chart tracking peak revenue times throughout the day.

### 4. 🖨️ Thermal Receipt Generation
* **Print-Ready Invoices**: Generates a standard 80mm-style thermal receipt layout.
* **Print Utility**: Directly triggers the browser print dialog with styling optimized for physical thermal receipt printers.

### 5. 🛠️ Operations & Data Management
* **Order History Log**: A searchable log of all transactions conducted during the day.
* **Export to CSV**: Export the daily transaction logs in CSV format for accounting/Excel.
* **Day Reset**: "Start New Day" feature to archive/clear the sales log and reset statistics.
* **Light/Dark Mode**: Fully adaptive color themes with seamless state persistence.
* **Local Persistence**: All order statistics, theme preferences, and settings are saved to browser `localStorage` (no internet required).

---

## 🛠️ Technology Stack

* **Frontend Structure**: HTML5 (Semantic layout)
* **Styling**: Vanilla CSS3 (custom CSS variables, responsive CSS Grid/Flexbox layouts, glassmorphism UI cards)
* **Core Logic**: Vanilla JavaScript (ES6+, DOM manipulation, localStorage caching)
* **Charts**: [Chart.js](https://www.chartjs.org/) via CDN
* **Typography**: [Google Fonts](https://fonts.google.com/) (*Outfit* & *Playfair Display*)
* **Icons**: Inline SVGs for lightweight and scalable icons.

---

## 📂 Project Structure

```
Saavi's Dosa/
├── index.html     # Main HTML structure, modal overlay & templates
├── styles.css     # CSS rules, themes, animations, & print media queries
├── app.js         # State management, POS actions, charts, & event handlers
└── README.md      # Project documentation
```

---

## 🚀 How to Run Locally

Since this app is built purely with client-side web technologies, **no installation or build steps are required**.

### Option 1: Direct Run
Double-click `index.html` or open it directly in any modern web browser (Chrome, Safari, Firefox, Edge).

### Option 2: Local Server (Recommended for Chart.js / Font loading)
Use a light web server like VS Code's **Live Server** extension, or run a python server in the project directory:
```bash
# For Python 3
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

---

## 📝 Menu List (Pre-configured)
The POS is preloaded with classic South Indian delights:
* **Idli & Vada**: Idli, Mendu Vada, Thatte Idli, Daal Vada, Appe
* **Utappa Specials**: Onion Utappa, Cheese Sada Utappa, Tomato Utappa, Masala Utappa, etc.
* **Dosa Specials**: Sada Dosa, Masala Dosa, Mysore Masala Dosa, Cheese Chilli Dosa, Corn Chilli Dosa, etc.

---

## 🔮 Future Enhancements
* Multi-device database synchronization (using SQLite/IndexedDB or Firebase).
* Custom tax (GST) and discount calculations.
* Individual waiter login/authentication.
* Detailed inventory tracking & ingredient levels warning system.
