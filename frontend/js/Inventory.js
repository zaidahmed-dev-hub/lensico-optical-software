document.addEventListener('DOMContentLoaded', () => {
    loadDashboardStats();
    setupButtonListeners();
});

// 1. Load Stats from Database
function loadDashboardStats() {
    fetch('http://localhost:3000/api/inventory-stats')
    .then(response => response.json())
    .then(data => {
        // Update Cards with data from DB
        document.getElementById('totalCostValue').innerText = "Rs. " + (data.totalCost || 0).toLocaleString();
        document.getElementById('totalSaleValue').innerText = "Rs. " + (data.totalSale || 0).toLocaleString();
        document.getElementById('totalProfitValue').innerText = "Rs. " + (data.profit || 0).toLocaleString();
        
        // Low Stock Alert
        const lowStockCount = data.lowStock || 0;
        document.getElementById('lowStockCount').innerHTML = `<span>${lowStockCount}</span> Items`;
    })
    .catch(error => {
        console.error('Error:', error);
    });
}

// 2. Setup Button Listeners for Categories
function setupButtonListeners() {
    // Frames Button
    document.getElementById('addFrameBtn').addEventListener('click', () => {
        addItem('Frame');
    });

    // Lenses Button
    document.getElementById('addLensBtn').addEventListener('click', () => {
        addItem('Standard Lenses');
    });
    
    // Contact Lenses Button
    document.getElementById('addContactBtn').addEventListener('click', () => {
        addItem('Contact Lenses');
    });

    // Accessories Button
    document.getElementById('addAccessBtn').addEventListener('click', () => {
        addItem('Accessories');
    });
}

// 3. Function to Add Item (Prompts for Input)
function addItem(categoryName) {
    // Simple Prompt for now (Future: Modal Form)
    const name = prompt("Enter Item Name:");
    if (!name) return; // Agar cancel kiya to wapas jao

    const qty = prompt("Enter Quantity:", "1");
    if (!qty) return;

    const cost = prompt("Enter Cost Price:", "0");
    if (!cost) return;

    const sale = prompt("Enter Sale Price:", "0");
    if (!sale) return;

    // Send Data to Backend
    fetch('http://localhost:3000/api/add-inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            name: name, 
            category: categoryName, 
            qty: qty, 
            cost: cost, 
            sale: sale 
        })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.success) {
            loadDashboardStats(); // Refresh Stats after adding
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert("Server Error: Make sure server is running.");
    });
}