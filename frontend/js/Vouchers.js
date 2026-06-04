document.addEventListener('DOMContentLoaded', () => {
    setDefaultDates();
    loadVoucherStats();
});

function setDefaultDates() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    
    document.getElementById('fromDate').value = firstDay.toISOString().split('T')[0];
    document.getElementById('toDate').value = today.toISOString().split('T')[0];
}

function loadVoucherStats() {
    // Dummy Data
    document.getElementById('totalExpense').innerText = "Rs. 0";
    document.getElementById('totalIncome').innerText = "Rs. 0";
}

document.getElementById('addVoucherBtn').addEventListener('click', () => {
    alert("Open Add New Voucher Form");
});