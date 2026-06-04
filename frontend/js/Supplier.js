document.addEventListener('DOMContentLoaded', () => {
    setDate();
    calcInvoiceAmount();
    generatePONumber();        // Auto Fetch PO Number
    setupSupplierListener();  // Fetch Prev Balance on name input
});

// --- New: Generate PO Number ---
function generatePONumber() {
    fetch('http://localhost:3000/api/get-next-po')
    .then(res => res.json())
    .then(data => {
        document.getElementById('billNo').value = data.poNumber;
    })
    .catch(err => console.error('PO Error:', err));
}

// --- New: Check Supplier & Prev Balance ---
function setupSupplierListener() {
    const nameInput = document.getElementById('suppName');
    
    // When user leaves name field
    nameInput.addEventListener('blur', () => {
        const name = nameInput.value;
        if (name.length > 2) {
            fetch(`http://localhost:3000/api/check-supplier?name=${name}`)
            .then(res => res.json())
            .then(data => {
                if (data.exists) {
                    document.getElementById('prevBal').value = data.balance;
                    calcFinalBal(); // Recalculate
                } else {
                    document.getElementById('prevBal').value = 0;
                    calcFinalBal();
                }
            });
        }
    });
}

function setDate() {
    document.getElementById('purchDate').value = new Date().toISOString().split('T')[0];
}

function addRow() {
    const tbody = document.getElementById('stockBody');
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td><input type="text" placeholder="Item Name" class="t-name" required></td>
        <td>
            <select class="t-cat">
                <option>Frame</option><option>Lens</option><option>Contact Lens</option>
                <option>Solution</option><option>Other</option>
            </select>
        </td>
        <td><input type="number" class="t-qty" value="1" min="0" oninput="calcRow(this)"></td>
        <td><input type="number" class="t-cost" placeholder="0" min="0" oninput="calcRow(this)"></td>
        <td><input type="number" class="t-mrp" placeholder="0" min="0"></td>
        <td><span class="t-total">0.00</span></td>
        <td><button type="button" class="btn-del-row" onclick="removeRow(this)"><i class="fa-solid fa-xmark"></i></button></td>
    `;
    tbody.appendChild(newRow);
}

function removeRow(btn) {
    const tbody = document.getElementById('stockBody');
    if (tbody.getElementsByTagName('tr').length > 1) {
        btn.closest('tr').remove();
        calcInvoiceAmount();
    } else { alert("Cannot delete the last row."); }
}

function calcRow(input) {
    const row = input.closest('tr');
    const qty = parseFloat(row.querySelector('.t-qty').value) || 0;
    const cost = parseFloat(row.querySelector('.t-cost').value) || 0;
    row.querySelector('.t-total').innerText = (qty * cost).toFixed(2);
    calcInvoiceAmount();
}

function calcInvoiceAmount() {
    let invoiceTotal = 0; 
    let totalQty = 0;
    
    document.querySelectorAll('.t-total').forEach(t => invoiceTotal += parseFloat(t.innerText) || 0);
    document.querySelectorAll('.t-qty').forEach(q => totalQty += parseFloat(q.value) || 0);
    
    document.getElementById('invoiceAmt').innerText = "Rs. " + invoiceTotal.toFixed(2);
    document.getElementById('totalItems').innerText = totalQty;
    
    calcFinalBal();
}

function calcFinalBal() {
    const invoiceAmtText = document.getElementById('invoiceAmt').innerText;
    const invoice = parseFloat(invoiceAmtText.replace('Rs. ', '')) || 0;
    
    const prevBal = parseFloat(document.getElementById('prevBal').value) || 0;
    const advance = parseFloat(document.getElementById('advanceAmt').value) || 0;
    
    const finalDue = invoice + prevBal - advance;
    
    document.getElementById('finalBalDue').innerText = "Rs. " + finalDue.toFixed(2);
}

// --- Save Purchase with Company & PO Number ---
function savePurchase(e) {
    e.preventDefault();

    // 1. Collect Supplier Data (Added Company)
    const supplier = {
        name: document.getElementById('suppName').value,
        company: document.getElementById('suppCompany').value, // New Field
        contact: document.getElementById('suppPhone').value,
        address: document.getElementById('suppAddress').value
    };

    // 2. Collect Bill Data (Changed Invoice to PO)
    const bill = {
        poNumber: document.getElementById('billNo').value, // Changed Key
        date: document.getElementById('purchDate').value,
        invoiceAmt: parseFloat(document.getElementById('invoiceAmt').innerText.replace('Rs. ', '')) || 0,
        prevBal: parseFloat(document.getElementById('prevBal').value) || 0,
        advance: parseFloat(document.getElementById('advanceAmt').value) || 0,
        balanceDue: parseFloat(document.getElementById('finalBalDue').innerText.replace('Rs. ', '')) || 0
    };

    // 3. Collect Items
    const items = [];
    const rows = document.querySelectorAll('#stockBody tr');
    
    rows.forEach(row => {
        const itemName = row.querySelector('.t-name').value;
        if (itemName) {
            items.push({
                name: itemName,
                category: row.querySelector('.t-cat').value,
                qty: row.querySelector('.t-qty').value,
                cost: row.querySelector('.t-cost').value,
                mrp: row.querySelector('.t-mrp').value,
                total: row.querySelector('.t-total').innerText
            });
        }
    });

    // 4. Send to Backend
    fetch('http://localhost:3000/api/save-purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplier, items, bill })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.success) {
            resetForm();
            generatePONumber(); // Get new PO for next entry
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert("Server error. Check console.");
    });
}

function resetForm() {
    document.getElementById('purchaseForm').reset();
    setDate();
    document.getElementById('stockBody').innerHTML = `
        <tr>
            <td><input type="text" placeholder="Item Name" class="t-name" required></td>
            <td><select class="t-cat"><option>Frame</option><option>Lens</option><option>Contact Lens</option><option>Solution</option><option>Other</option></select></td>
            <td><input type="number" class="t-qty" value="1" min="0" oninput="calcRow(this)"></td>
            <td><input type="number" class="t-cost" placeholder="0" min="0" oninput="calcRow(this)"></td>
            <td><input type="number" class="t-mrp" placeholder="0" min="0"></td>
            <td><span class="t-total">0.00</span></td>
            <td><button type="button" class="btn-del-row" onclick="removeRow(this)"><i class="fa-solid fa-xmark"></i></button></td>
        </tr>`;
    calcInvoiceAmount();
}