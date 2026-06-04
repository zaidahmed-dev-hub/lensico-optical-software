const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ============================================================
// DATABASE CONNECTION SETUP
// ============================================================
const db = mysql.createConnection({
    host: "localhost",
    port: 3307,          // XAMPP MySQL Port
    user: "root",        // Default XAMPP User
    password: "",        // Default XAMPP Password
    database: "lensico_db"
});

db.connect(err => {
    if (err) {
        console.log("Database Connection Failed: " + err.message);
    } else {
        console.log("Database Connected Successfully!");
    }
});


// ============================================================
// SECTION 1: INVENTORY APIS
// ============================================================

// API: Get Inventory Stats
app.get('/api/inventory-stats', (req, res) => {
    const sql = "SELECT * FROM inventory";
    
    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json(err);
        }

        let totalCost = 0; let totalSale = 0; let profit = 0; let lowStock = 0;

        result.forEach(item => {
            totalCost += item.quantity * item.cost_price;
            totalSale += item.quantity * item.sale_price;
            profit += item.quantity * (item.sale_price - item.cost_price);
            if(item.quantity < 5) lowStock++;
        });

        res.json({ totalCost, totalSale, profit, lowStock });
    });
});

// API: Add Inventory Item
app.post('/api/add-inventory', (req, res) => {
    const { name, category, qty, cost, sale } = req.body;
    const sql = "INSERT INTO inventory (item_name, category, quantity, cost_price, sale_price) VALUES (?, ?, ?, ?, ?)";
    
    db.query(sql, [name, category, qty, cost, sale], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true, message: "Item Added Successfully!" });
    });
});


// ============================================================
// SECTION 2: SUPPLIER APIS
// ============================================================

// API: Get Next Auto-Generated PO Number (Safe Logic)
app.get('/api/get-next-po', (req, res) => {
    const yearPrefix = new Date().getFullYear().toString().substr(-2); // "26"
    
    const sql = `SELECT po_number FROM purchases WHERE po_number LIKE '${yearPrefix}%' ORDER BY po_number DESC LIMIT 1`;

    db.query(sql, (err, result) => {
        if (err) {
            console.log("DB Error:", err);
            return res.status(500).json(err);
        }

        let nextNum = 1;

        if (result.length > 0) {
            const lastPO = result[0].po_number;
            const numPart = parseInt(lastPO.slice(-3)); 
            if (!isNaN(numPart)) {
                nextNum = numPart + 1;
            }
        }

        const newPO = yearPrefix + String(nextNum).padStart(3, '0');
        res.json({ poNumber: newPO });
    });
});

// API: Check Supplier & Get Previous Balance
app.get('/api/check-supplier', (req, res) => {
    const name = req.query.name;
    if (!name) return res.status(400).json({ error: "Name required" });

    const sql = "SELECT id, current_balance FROM suppliers WHERE name = ?";
    db.query(sql, [name], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.length > 0) {
            res.json({ exists: true, balance: result[0].current_balance, id: result[0].id });
        } else {
            res.json({ exists: false, balance: 0 });
        }
    });
});

// API: Save Purchase
app.post('/api/save-purchase', (req, res) => {
    console.log("Purchase Data Received:", req.body);
    const { supplier, items, bill } = req.body;

    const findSql = "SELECT id, current_balance FROM suppliers WHERE name = ?";
    db.query(findSql, [supplier.name], (err, result) => {
        if (err) throw err;

        let supplierId;
        let oldBalance = 0;

        if (result.length > 0) {
            supplierId = result[0].id;
            oldBalance = parseFloat(result[0].current_balance) || 0;
            
            if(supplier.company) {
                db.query("UPDATE suppliers SET company_name = ?, contact = ?, address = ? WHERE id = ?", 
                [supplier.company, supplier.contact, supplier.address, supplierId]);
            }
            saveBill(supplierId, oldBalance);
        } else {
            const insertSql = "INSERT INTO suppliers (name, company_name, contact, address, current_balance) VALUES (?, ?, ?, ?, 0)";
            db.query(insertSql, [supplier.name, supplier.company, supplier.contact, supplier.address], (err, newSup) => {
                if (err) throw err;
                supplierId = newSup.insertId;
                saveBill(supplierId, 0);
            });
        }
    });

    function saveBill(supId, oldBal) {
        const purchaseSql = "INSERT INTO purchases (supplier_id, po_number, date, total_amount, prev_balance, advance_paid, balance_due) VALUES (?, ?, ?, ?, ?, ?, ?)";
        const values = [
            supId, bill.poNumber, bill.date, bill.invoiceAmt, bill.prevBal, bill.advance, bill.balanceDue
        ];

        db.query(purchaseSql, values, (err, purchaseResult) => {
            if (err) throw err;
            const purchaseId = purchaseResult.insertId;
            
            const updateBalSql = "UPDATE suppliers SET current_balance = ? WHERE id = ?";
            db.query(updateBalSql, [bill.balanceDue, supId]);

            saveItems(purchaseId);
        });
    }

    function saveItems(purchId) {
        const itemSql = "INSERT INTO purchase_items (purchase_id, item_name, category, qty, cost_price, sale_price, total) VALUES ?";
        const itemValues = items.map(item => [
            purchId, item.name, item.category, item.qty, item.cost, item.mrp, item.total
        ]);

        db.query(itemSql, [itemValues], (err, result) => {
            if (err) {
                console.error("SQL Error:", err);
                return res.status(500).json({ success: false, message: "Item Save Error" });
            }
            res.json({ success: true, message: "Purchase Saved Successfully!" });
        });
    }
});


// ============================================================
// SECTION 3: NEW CUSTOMER & PRESCRIPTION APIS (NEW)
// ============================================================

// API 1: Save Customer Details
app.post('/api/save-customer', (req, res) => {
    const { name, phone, age, gender, recommended_by, email, address, cnic } = req.body;

    // Step 1: Check if customer exists by Phone
    const checkSql = "SELECT id FROM customers WHERE phone = ?";
    db.query(checkSql, [phone], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: "Database error" });
        }

        // Agar Customer mil gaya
        if (result.length > 0) {
            return res.json({ 
                success: true, 
                message: "Customer already exists", 
                customerId: result[0].id 
            });
        }

        // Agar Naya Customer hai
        const insertSql = `
            INSERT INTO customers (name, phone, age, gender, recommended_by, email, address, cnic, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `;
        
        db.query(insertSql, [name, phone, age, gender, recommended_by, email, address, cnic], (err, insertResult) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ error: "Failed to save customer" });
            }
            
            res.json({ 
                success: true, 
                message: "New customer saved", 
                customerId: insertResult.insertId 
            });
        });
    });
});

// API 2: Save Prescription Details
app.post('/api/save-prescription', (req, res) => {
    const data = req.body; // Frontend se data

    const sql = `
        INSERT INTO prescriptions (
            customer_id, 
            date, 
            delivery_date,
            right_sph, right_cyl, right_axis, right_va, right_add,
            left_sph, left_cyl, left_axis, left_va, left_add,
            ipd, 
            total_amount, discount, advance, balance,
            frame_details, r_lens, l_lens, remarks
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        data.customer_id,
        data.date,
        data.delivery_date,
        data.right_sph, data.right_cyl, data.right_axis, data.right_va, data.right_add,
        data.left_sph, data.left_cyl, data.left_axis, data.left_va, data.left_add,
        data.ipd,
        data.total_amount, data.discount, data.advance, data.balance,
        data.frame_details, data.r_lens, data.l_lens, data.remarks
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.log("Prescription Error:", err);
            return res.status(500).json({ error: "Failed to save prescription" });
        }
        
        res.json({ 
            success: true, 
            message: "Prescription saved successfully",
            prescriptionId: result.insertId 
        });
    });
});


// ============================================================
// START SERVER
// ============================================================
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});