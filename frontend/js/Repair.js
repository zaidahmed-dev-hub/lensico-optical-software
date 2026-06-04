document.addEventListener('DOMContentLoaded', () => {
    setDates();
});

function setDates() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('receiveDate').value = today;
    
    // Default delivery 2 days later
    const delivery = new Date();
    delivery.setDate(delivery.getDate() + 2);
    document.getElementById('deliveryDate').value = delivery.toISOString().split('T')[0];
}

function calcRepairBal() {
    const total = parseFloat(document.getElementById('totalAmt').value) || 0;
    const advance = parseFloat(document.getElementById('advanceAmt').value) || 0;
    const balance = total - advance;
    document.getElementById('balanceAmt').innerText = "Rs. " + balance.toFixed(2);
}

function saveRepair(e) {
    e.preventDefault();
    alert("Repair Job Saved Successfully!");
    // Future: Backend logic
    e.target.reset();
    setDates();
    calcRepairBal();
}