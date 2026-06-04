document.addEventListener('DOMContentLoaded', () => {
    // Set current month dates automatically
    setDefaultDates();
    loadStats();
});

function setDefaultDates() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    
    document.getElementById('fromDate').value = firstDay.toISOString().split('T')[0];
    document.getElementById('toDate').value = today.toISOString().split('T')[0];
}

function loadStats() {
    // Dummy Data for now
    document.getElementById('totalRevenue').innerText = "Rs. 0";
    document.getElementById('totalCustomers').innerText = "0";
    document.getElementById('totalProducts').innerText = "0";
    document.getElementById('totalPrescriptions').innerText = "0";
}

// Add Sale Button Listener
document.getElementById('addNewSaleBtn').addEventListener('click', () => {
    // Future: Open POS or New Sale Modal
    alert("Open New Sale Form");
});