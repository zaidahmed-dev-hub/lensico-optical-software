// 1. Page Load
document.addEventListener('DOMContentLoaded', () => {
    populateDropdowns();
    setCurrentDate();
    setupEventListeners();
});

// 2. Dropdowns Logic
function populateDropdowns() {
    const selects = document.querySelectorAll('.sph-cyl-drop');
    selects.forEach(s => {
        let options = '';
        for (let i = 24.00; i >= 0.25; i -= 0.25) {
            options += `<option value="+${i.toFixed(2)}">+${i.toFixed(2)}</option>`;
        }
        options += '<option value="0.00" selected>0.00</option>';
        for (let i = 0.25; i <= 24.00; i += 0.25) {
            options += `<option value="-${i.toFixed(2)}">-${i.toFixed(2)}</option>`;
        }
        s.innerHTML = options;
    });
}

// 3. Date Logic
function setCurrentDate() {
    const dateElement = document.getElementById('currentDate');
    const orderDateInput = document.getElementById('orderDate');
    const today = new Date();

    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    
    dateElement.innerText = `${day}/${month}/${year}`;
    orderDateInput.value = today.toISOString().slice(0, 16);
}

// 4. Event Listeners
function setupEventListeners() {
    // Payment Calculation
    const inputs = ['totalAmt', 'discountAmt', 'advanceAmt'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', calcBalance);
    });

    // Doctor Toggle
    document.getElementById('recommendedBy').addEventListener('change', toggleDoctorField);

    // Reset Button
    document.getElementById('resetBtn').addEventListener('click', () => {
        document.getElementById('customerForm').reset();
        setCurrentDate(); 
        calcBalance(); 
    });
    
    // Modal Buttons
    document.getElementById('closeBtn').addEventListener('click', closePreview);
    document.getElementById('printBtn').addEventListener('click', finalSaveAndPrint);
}

// 5. Toggle Doctor Field
function toggleDoctorField() {
    const field = document.getElementById('doctorNameField');
    field.style.display = (document.getElementById('recommendedBy').value === 'doctor') ? 'flex' : 'none';
}

// 6. Balance Calculation
function calcBalance() {
    const total = parseFloat(document.getElementById('totalAmt').value) || 0;
    const disc = parseFloat(document.getElementById('discountAmt').value) || 0;
    const adv = parseFloat(document.getElementById('advanceAmt').value) || 0;
    const bal = total - disc - adv;
    document.getElementById('balanceText').innerText = bal.toFixed(2);
}

// 7. Preview Logic
function showPreview(e) {
    e.preventDefault();

    // Data Collect
    const name = document.getElementById('custName').value;
    const contact = document.getElementById('contact').value || 'N/A';
    const age = document.getElementById('age').value || '-';
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const ipd = document.getElementById('ipd').value;

    const rsph = document.getElementById('rsph').value;
    const rcyl = document.getElementById('rcyl').value;
    const raxis = document.getElementById('raxis').value;
    const rva = document.getElementById('rva').value;

    const lsph = document.getElementById('lsph').value;
    const lcyl = document.getElementById('lcyl').value;
    const laxis = document.getElementById('laxis').value;
    const lva = document.getElementById('lva').value;

    const total = document.getElementById('totalAmt').value || '0';
    const adv = document.getElementById('advanceAmt').value || '0';
    const bal = document.getElementById('balanceText').innerText;

    // Report HTML
    const reportHTML = `
        <div class="prescription-slip">
            <div class="slip-header">
                <h2>LENSICO OPTICAL</h2>
                <p>Shop Location: Sukkur, Sindh | Contact: XXX-XXXXXXX</p>
                <hr>
                <h3>PRESCRIPTION RECORD</h3>
            </div>
            
            <div class="slip-customer">
                <p><strong>Customer:</strong> ${name}</p>
                <p><strong>Contact:</strong> ${contact}</p>
                <p><strong>Age:</strong> ${age} | <strong>Gender:</strong> ${gender}</p>
                <p><strong>Date:</strong> ${document.getElementById('currentDate').innerText}</p>
            </div>

            <table class="slip-vision">
                <thead>
                    <tr>
                        <th>Eye</th><th>SPH</th><th>CYL</th><th>Axis</th><th>VA</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Right (OD)</strong></td>
                        <td>${rsph}</td>
                        <td>${rcyl}</td>
                        <td>${raxis}</td>
                        <td>${rva}</td>
                    </tr>
                    <tr>
                        <td><strong>Left (OS)</strong></td>
                        <td>${lsph}</td>
                        <td>${lcyl}</td>
                        <td>${laxis}</td>
                        <td>${lva}</td>
                    </tr>
                </tbody>
            </table>

            <div class="slip-payment">
                <p><strong>Total Amount:</strong> Rs. ${total}</p>
                <p><strong>Advance:</strong> Rs. ${adv}</p>
                <p style="font-size: 18px; color: #c2185b;"><strong>Balance Due:</strong> Rs. ${bal}</p>
            </div>
            
            <div class="slip-footer">
                <p>IPD: ${ipd} mm</p>
                <p>_____________________<br>Optician Signature</p>
            </div>
        </div>
    `;

    document.getElementById('previewBody').innerHTML = reportHTML;
    document.getElementById('previewModal').style.display = 'flex';
    
    return false;
}

// 8. Close Modal
function closePreview() {
    document.getElementById('previewModal').style.display = 'none';
}

// 9. Final Save & Print (UPDATED WITH BACKEND LOGIC)
async function finalSaveAndPrint() {
    // 1. Collect Customer Data
    const custName = document.getElementById('custName').value;
    const contact = document.getElementById('contact').value;
    const age = document.getElementById('age').value;
    const gender = document.querySelector('input[name="gender"]:checked').value;
    
    // Doctor Logic
    const recByValue = document.getElementById('recommendedBy').value;
    const docName = document.getElementById('docName').value;
    const recommended_by = (recByValue === 'doctor') ? docName : 'Self';

    // 2. Collect Prescription Data
    const prescriptionData = {
        customer_id: null, // Will get after customer save
        date: document.getElementById('orderDate').value,
        delivery_date: document.getElementById('deliveryDate').value,
        
        right_sph: document.getElementById('rsph').value,
        right_cyl: document.getElementById('rcyl').value,
        right_axis: document.getElementById('raxis').value,
        right_va: document.getElementById('rva').value,
        right_add: document.getElementById('radd').value,
        
        left_sph: document.getElementById('lsph').value,
        left_cyl: document.getElementById('lcyl').value,
        left_axis: document.getElementById('laxis').value,
        left_va: document.getElementById('lva').value,
        left_add: document.getElementById('ladd').value,
        
        ipd: document.getElementById('ipd').value,
        
        total_amount: document.getElementById('totalAmt').value || 0,
        discount: document.getElementById('discountAmt').value || 0,
        advance: document.getElementById('advanceAmt').value || 0,
        balance: document.getElementById('balanceText').innerText,
        
        frame_details: document.getElementById('frameSearch').value,
        r_lens: document.getElementById('rLens').value,
        l_lens: document.getElementById('lLens').value,
        remarks: document.getElementById('remarks').value
    };

    try {
        // STEP A: Save Customer & Get ID
        const custResponse = await fetch('http://localhost:3000/api/save-customer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: custName,
                phone: contact,
                age: age,
                gender: gender,
                recommended_by: recommended_by,
                email: "", // Add fields if in HTML
                address: "", 
                cnic: ""
            })
        });

        const custResult = await custResponse.json();

        if (custResult.success) {
            // STEP B: Save Prescription using Customer ID
            prescriptionData.customer_id = custResult.customerId;

            const prescResponse = await fetch('http://localhost:3000/api/save-prescription', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(prescriptionData)
            });

            const prescResult = await prescResponse.json();

            if (prescResult.success) {
                alert('Data Saved Successfully!');
                window.print(); // Print only if saved
            } else {
                alert('Error saving prescription.');
            }
        } else {
            alert('Error saving customer.');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Server Error: Could not connect to backend.');
    }
}