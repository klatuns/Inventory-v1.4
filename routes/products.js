var express = require("express");
var router = express.Router();
async function fetchData() {
  const fetch = (await import('node-fetch')).default;
  
}
var Product = require("../models/product");
const User = require("../models/user");
const History = require("../models/history");
const Customer = require("../models/customers");
var Payment = require("../models/payments");
const SessionLog = require("../models/sessionlogs");
const Category = require("../models/category");


//THE HOMEPAGE
router.get("/", isLoggedIn, async function(req, res) {
    try {
        const categories = await Category.find({});
        const products = await Product.find({}).populate("category"); 
        res.render("home", { products,categories});
    } catch (error) {
        console.error("Error loading home page:", error);
        res.status(500).send("Internal Server Error");
    }
});


//NEW PRODUCT PAGE
router.get("/admin/newproduct", isLoggedInAdmin, async (req, res) => {
    const categories = await Category.find({});
    res.render("newproduct", { categories });
});

//NEW PRODUCT CATEGORY
router.post("/admin/categories", isLoggedInAdmin, async (req, res) => {
  try {
    const name = req.body.name.trim();

    // Prevent duplicates
    const existing = await Category.findOne({ name: { $regex: new RegExp("^" + name + "$", "i") } });
    if (existing) {
      req.flash("error", "Category already exists");
    } else {
      await Category.create({ name });
      req.flash("success", "Category added");
    }

    res.redirect("/admin/newproduct");
  } catch (err) {
    console.error("Error adding category:", err);
    req.flash("error", "Failed to add category");
    res.redirect("/admin/newproduct");
  }
});


//SALES PAGE
router.get("/sale", isLoggedIn, async function(req, res) {
    try {
        const categories = await Category.find({});
        const products = await Product.find({}).populate("category");
        const allProducts = await Product.find({});
        const allCustomers = await Customer.find({});

        res.render("sale", {
            products: allProducts,
            customers: allCustomers,
            categories: categories || ""
        });
    } catch (err) {
        console.error("Error loading sale page:", err);
        res.status(500).send("Internal Server Error");
    }
});

//NEW PRODUCT POST ROUTE
router.post("/admin/products", isLoggedInAdmin, async (req, res) => {
  try {
    

    const newProduct = {
      code: req.body.code.trim(),
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      price: Number(req.body.price),
      quantity: Number(req.body.quantity),
      category: req.body.category  // ✅ this should be a valid category ID
    };

    await Product.create(newProduct);
    req.flash("success", "Product added successfully");
    res.redirect("/admin/products");
  } catch (err) {
    console.error("Error creating product:", err);
    req.flash("error", "Failed to add product");
    res.redirect("/admin/products");
  }
});



//EDITING PRODUCT
router.get("/admin/products/:id/edit", isLoggedInAdmin, async (req, res) => {
    try {
        const foundProduct = await Product.findById(req.params.id);
        if (!foundProduct) {
            return res.status(404).send("Product not found");
        }
        res.render("edit", { product: foundProduct });
    } catch (err) {
        console.error("Error fetching product for edit:", err);
        res.status(500).send("Internal Server Error");
    }
});




// UPDATE PRODUCT ROUTE
router.put("/admin/products/:id", isLoggedInAdmin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            req.flash("error", "Product not found");
            return res.redirect("/admin/products");
        }

        const updatedProduct = req.body.product;
        if (!updatedProduct) {
            req.flash("error", "Missing or invalid product details");
            return res.redirect(`/admin/products/${req.params.id}/edit`);
        }

        const changes = [];

        // Normalize & compare
        const quantity = parseInt(updatedProduct.quantity);
        const price = parseFloat(updatedProduct.price);
        const name = updatedProduct.name.trim();
        const description = updatedProduct.description.trim();
        const code = updatedProduct.code.trim();

        if (product.quantity !== quantity) {
            changes.push({ field: "quantity", oldValue: product.quantity, newValue: quantity });
            product.quantity = quantity;
        }

        if (product.price !== price) {
            changes.push({ field: "price", oldValue: product.price, newValue: price });
            product.price = price;
        }

        if (product.name !== name) {
            changes.push({ field: "name", oldValue: product.name, newValue: name });
            product.name = name;
        }

        if (product.description !== description) {
            changes.push({ field: "description", oldValue: product.description, newValue: description });
            product.description = description;
        }

        if (product.code !== code) {
            changes.push({ field: "code", oldValue: product.code, newValue: code });
            product.code = code;
        }

        if (changes.length > 0) {
            product.updateLogs.push({
                updatedBy: req.user.firstname,
                updatedAt: new Date(),
                changes
            });

            await product.save();
            req.flash("success", "Product updated successfully");
        } else {
            req.flash("info", "No changes were made");
        }

        res.redirect("/admin/products");

    } catch (err) {
        console.error(err);
        req.flash("error", "An error occurred while updating the product");
        res.redirect(`/admin/products/${req.params.id}/edit`);
    }
});


//Logs page 
router.get("/admin/logs", isLoggedInAdmin, async (req, res) => {
    try {
        const { user, product, startDate, endDate, page = 1, limit = 10 } = req.query;

        const products = await Product.find({}, "name updateLogs");

        let allLogs = [];

        products.forEach(p => {
            p.updateLogs.forEach(log => {
                allLogs.push({
                    productName: p.name,
                    updatedBy: log.updatedBy,
                    updatedAt: log.updatedAt,
                    changes: log.changes
                });
            });
        });

        // Filter logic
        if (user) {
            allLogs = allLogs.filter(log => log.updatedBy?.toLowerCase().includes(user.toLowerCase()));
        }

        if (product) {
            allLogs = allLogs.filter(log => log.productName?.toLowerCase().includes(product.toLowerCase()));
        }

        if (startDate) {
            const start = new Date(startDate);
            allLogs = allLogs.filter(log => new Date(log.updatedAt) >= start);
        }

        if (endDate) {
            const end = new Date(endDate);
            allLogs = allLogs.filter(log => new Date(log.updatedAt) <= end);
        }

        // Sort
        allLogs.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        const totalLogs = allLogs.length;
        const currentPage = parseInt(page);
        const logsPerPage = parseInt(limit);
        const startIndex = (currentPage - 1) * logsPerPage;
        const endIndex = startIndex + logsPerPage;

        const paginatedLogs = allLogs.slice(startIndex, endIndex);

        res.render("logs", {
            allLogs: paginatedLogs,
            filters: req.query,
            currentPage,
            totalPages: Math.ceil(totalLogs / logsPerPage),
            totalLogs
        });

    } catch (err) {
        console.error(err);
        req.flash("error", "Failed to load logs");
        res.redirect("/admin/products");
    }
});

//Session Logs
router.get("/admin/session-logs", isLoggedInAdmin, async (req, res) => {
    const logs = await SessionLog.find().sort({ loginTime: -1 });
    res.render("sessionlogs", { logs });
});

//User sessions

router.get("/admin/session-logs/user/:id", isLoggedInAdmin, async (req, res) => {
    try {
        const userId = req.params.id;

        // Get the user
        const user = await User.findById(userId);
        if (!user) {
            req.flash("error", "User not found.");
            return res.redirect("/admin/users");
        }

        // Find session logs by userId
        const logs = await SessionLog.find({ userId }).sort({ loginTime: -1 });

        res.render("userlog", {
            user,
            logs
        });
    } catch (err) {
        console.error(err);
        req.flash("error", "Error loading session logs.");
        res.redirect("/admin/users");
    }
});


// Render the product updates page
router.get("/admin/products/:id/updates", isLoggedInAdmin, async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
        req.flash("error", "Product not found");
        return res.redirect("/admin/products");
    }

    res.render("productUpdates", { product });
});


//! THE HISTORY PAGE

router.get("/sale/history", isLoggedIn, async (req, res) => {
  try {
    const filter = {};
    const { cashier, category, paymentOption, startDate, endDate } = req.query; // include date filters

    if (cashier) {
      filter.cashier = cashier;
    }

    if (category) {
      filter["history.category"] = category; // using ObjectId from dropdown
    }

    if (paymentOption) {
      filter.paymentOption = paymentOption;
    }

    // ✅ Date filter
    if (startDate || endDate) {
      filter.Time = {};
      if (startDate) {
        filter.Time.$gte = new Date(startDate);
      }
      if (endDate) {
        // set endDate to end of day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.Time.$lte = end;
      }
    }


    const allReceipts = await History.find(filter)
      .populate("history.category")
      .sort({ Time: -1 });

    const staffList = await History.distinct("cashier");
    const categoryList = await Category.find({});
    const paymentOptions = ["cash", "transfer", "credit"];

    res.render("history", {
      histories: allReceipts,
      staffList,
      categoryList,
      paymentOptions,
      
      selectedCashier: cashier || "",
      selectedCategory: category || "",
      selectedPaymentOption: paymentOption || "",
      selectedStartDate: startDate || "",
      selectedEndDate: endDate || ""
      
      
    });
    
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).send("Internal Server Error");
  }
});



// Save Sale History
router.post("/sale/history", async function(req, res) {
    const { customer, products, receiptKey, cashier, paymentOption } = req.body;

    if (!receiptKey || !Array.isArray(products)) {
        return res.status(400).json({ success: false, message: 'Invalid request payload.' });
    }

    try {
        // Build sale history with categories
        const history = await Promise.all(products.map(async product => {
            const { name, price, quantity } = product;
            // 🔍 Look up category from Product model
            const dbProduct = await Product.findOne({ name });

            return {
                name,
                price,
                quantity,
                total: price * quantity,
                category: dbProduct?.category || null
            };
        }));

        // Save to History collection
        const savedHistory = await History.create({
            customer,
            history,
            cashier,
            receiptKey,
            paymentOption
        });

        // Add to SessionLog if user is logged in
        if (req.user && req.session.sessionLogId) {
            const productsSold = history.map(p => ({
                name: p.name,
                price: p.price,
                quantity: p.quantity,
                cashier,
                receiptKey,
                category: p.category,
                productId: p._id || null
            }));

            await SessionLog.findByIdAndUpdate(req.session.sessionLogId, {
                $push: { productsSold: { $each: productsSold } },
                $set: { paymentOption }
            });
        }

        res.json({ success: true, message: 'Receipt saved to history.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error saving receipt to history.' });
    }
});


// GET SALE HISTORY BY STAFF 
router.get('/sale/by-cashier', isLoggedInAdmin, async (req, res) => {
    const name = req.query.name; // Full name e.g., "John Doe"
    

    try {
        const sales = await History.find({ cashier: name }) .sort({ Time: -1 });;
const grouped = {};

sales.forEach(sale => {
    const date = sale.Time.toISOString().split('T')[0]; // 'YYYY-MM-DD'
    const total = sale.history.reduce((sum, item) => sum + item.total, 0);

    if (!grouped[date]) grouped[date] = 0;
    grouped[date] += total;
});

const chartLabels = Object.keys(grouped);
const chartData = Object.values(grouped);
        res.render('cashiersales', {
            name,
            sales,
             chartLabels,
    chartData
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Could not fetch sales.");
    }
});


// UPDATING THE QUANTITY
router.put("/product/:id", async (req, res) => {
    try {
        const obj = JSON.parse(Object.keys(req.body)[0]); // Assuming body is sent as raw JSON string
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const newQuantity = product.quantity - obj.quantity;

        await Product.findByIdAndUpdate(req.params.id, { quantity: newQuantity });

        res.status(200).json({ message: "Product updated successfully" });

    } catch (err) {
        console.error("Error updating product:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


//ADMIN PAGE
router.get("/admin", isLoggedInAdmin, function(req, res) {
    res.render("adminPage");
});
// ADMIN USERS PAGE
router.get("/admin/users", isLoggedInAdmin, async function(req, res) {
    try {
        const allUsers = await User.find({});
        res.render("adminUsers", { users: allUsers });
    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to load users");
    }
});

//ADMIN PRODUCTS LIST
router.get("/admin/products", isLoggedInAdmin, async (req, res) => {
    try {
         const categories = await Category.find({});
        const products = await Product.find({}).populate("category"); 
        res.render("adminproduct", { products, categories }); 
    } catch (err) {
        console.error("Error fetching products:", err);
        res.status(500).send("Internal Server Error");
    }
});



//ADMIN CUSTOMERS PAGE

router.get("/admin/customers", isLoggedIn, async (req, res) => {
    try {
        const allCustomers = await Customer.find({});
        res.render("customers", { customers: allCustomers });
    } catch (err) {
        console.error(err);
        res.status(500).send("An error occurred while retrieving customers.");
    }
});

//NEW CUSTOMER
router.get("/admin/customers/new_customer", isLoggedInAdmin, (req, res) => {
        res.render("newcustomer");
    })
    //ADDING customers TO THE DATABASE
router.post("/admin/customers", isLoggedInAdmin, async (req, res) => {
    try {
        const name = req.body.name.trim();
        const tel = req.body.tel.trim();
        const address = req.body.address.trim();

        const newCustomer = { name, tel, address };
        await Customer.create(newCustomer);

        req.flash("success", "Customer added successfully");
        res.redirect("/admin/customers");
    } catch (err) {
        console.error("Error creating customer:", err);
        req.flash("error", "Failed to add customer. Please try again.");
        res.redirect("/admin/customers");
    }
});


//EDITING customers
router.get("/admin/customers/:id/edit", isLoggedInAdmin, async (req, res) => {
    try {
        const foundCustomer = await Customer.findById(req.params.id);
        if (!foundCustomer) {
            req.flash("error", "Customer not found");
            return res.redirect("/admin/customers");
        }
        res.render("customeredit", { customer: foundCustomer });
    } catch (err) {
        console.error("Error fetching customer:", err);
        req.flash("error", "An error occurred");
        res.redirect("/admin/customers");
    }
});



// UPDATE CUSTOMER ROUTE
router.put("/admin/customers/:id", isLoggedInAdmin, async (req, res) => {
    try {
        const updatedData = {
            name: req.body.customer.name.trim(),
            tel: req.body.customer.tel.trim(),
            address: req.body.customer.address.trim()
        };
        if (!updatedData.name || !updatedData.tel || !updatedData.address) {
    req.flash("error", "All fields are required");
    return res.redirect(`/admin/customers/${req.params.id}/edit`);
}


        await Customer.findByIdAndUpdate(req.params.id, updatedData);
        req.flash("success", "Customer updated successfully");
        res.redirect("/admin/customers");
    } catch (err) {
        console.error("Error updating customer:", err);
        req.flash("error", "Failed to update customer");
        res.redirect("/admin/customers");
    }
});

// CUSTOMER DELETE ROUTE
router.delete("/admin/customers/:id", isLoggedInAdmin, async function(req, res) {
    try {
        const customerId = req.params.id;

        const customer = await Customer.findByIdAndDelete(customerId);
        if (!customer) {
            req.flash("error", "Customer not found");
            return res.redirect("/admin/customers");
        }

        await Promise.all([
            History.deleteMany({ customer: customerId }),
            Payment.deleteMany({ customer: customerId })
        ]);

        req.flash("success", "Customer and associated records deleted");
        res.redirect("/admin/customers");
    } catch (err) {
        console.error("Error deleting customer:", err);
        req.flash("error", "Failed to delete customer");
        res.redirect("/admin/customers");
    }
});



//REPRINT RECEIPT
router.get("/sale/history/receipt", isLoggedIn, async(req, res) => {
    const receiptKey = req.query.receiptkey;
    // console.log('Receipt Key:', receiptKey);

    try {
        const receiptHistory = await History.findOne({ receiptKey: receiptKey });
        // console.log('Receipt History:', receiptHistory);

        if (!receiptHistory) {
            return res.status(404).render('reprintreceipt', { receiptKey });
        }

        // Ensure receiptHistory is an array
        if (!Array.isArray(receiptHistory.history)) {
            console.error('Invalid receipt format.');
            return res.status(500).send('Invalid receipt format.');
        }

        res.render('receipt', { receiptHistory: receiptHistory.history, receiptKey });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error finding the receipt.');
    }
});



//! CUSTOMER PURCHASE HISTORY
router.get('/customers/:id/purchaseHistory', isLoggedIn, async(req, res) => {
    const customerId = req.params.id;

    try {
        // Fetch customer details
        const foundCustomer = await Customer.findById(customerId);

        // Fetch all purchase history for the customer
        const purchaseHistory = await History.find({ customer: customerId }).sort({ Time: -1 });
        // Fetch all payment history for the customer
        const payments = await Payment.find({ customer: customerId }).sort({ Time: -1 });

        if (!foundCustomer || !purchaseHistory || purchaseHistory.length === 0) {
            // Handle the case where either customer or purchase history is not found
            return res.status(404).render('customerhistory', { customer: foundCustomer });
        }
        // Calculate outstanding balance
        const totalPaid = payments.reduce((total, payment) => total + payment.paid, 0);
        const totalAmount = payments.reduce((total, payment) => total + payment.amount, 0);
        const outstandingBalance = totalAmount - totalPaid;

        // Render the purchase history view with all records
        res.render('purchaseHistory', { customer: foundCustomer, purchaseHistory, payments, outstandingBalance, totalPaid, totalAmount });
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }
});

//! CLEAR CUSTOMER PURCHASE HISTORY
router.post('/customers/:id/removeAllHistory', isLoggedInAdmin, async(req, res) => {
    const customerId = req.params.id;

    try {
        // Remove all purchase history for the customer
        await History.deleteMany({ customer: customerId });

        // Redirect back to the purchase history page
        res.redirect(`/customers/${customerId}/purchaseHistory`);
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }
});


// CUSTOMER PAYMENTS PAGE
router.get('/customers/:id/paymentHistory', isLoggedIn, async(req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);
        const customerId = req.params.id;

        if (!customer) {
            return res.status(404).render('error', { message: 'Customer not found' });
        }

        const payments = await Payment.find({ customer: customerId });

       

        res.render('paymentHistory', { customer, payments });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Internal Server Error' });
    }
});



// NEW PAYMENT PAGE
router.get('/customers/:id/newPayment', isLoggedIn, async(req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) {
            return res.status(404).render('error', { message: 'Customer not found' });
        }
        res.render('newpayment', { customer: customer });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Internal Server Error' });
    }
});


// ADDING PAYMENT TO THE DATABASE
router.post("/customers/:id/new_payment", isLoggedIn, async (req, res) => {
    const customerId = req.params.id;

    let amount = parseFloat(req.body.amount);
    let paid = parseFloat(req.body.paid);

    if (isNaN(amount) || isNaN(paid) || amount < 0 || paid < 0 || paid > amount) {
        req.flash("error", "Invalid payment input");
        return res.redirect(`/customers/${customerId}/paymentHistory`);
    }

    const outstanding = amount - paid;

    const newPayment = {
        amount,
        paid,
        outstanding,
        customer: customerId,
        createdAt: new Date()
    };

    try {
        await Payment.create(newPayment);
        req.flash("success", "Payment recorded successfully");
        res.redirect(`/customers/${customerId}/paymentHistory`);
    } catch (err) {
        console.error("Payment creation error:", err);
        req.flash("error", "Payment could not be recorded");
        res.redirect(`/customers/${customerId}/paymentHistory`);
    }
});

//EDITING PAYMENTS
router.get("/admin/payments/:id/edit", isLoggedInAdmin, async (req, res) => {
    try {
        const foundPayment = await Payment.findById(req.params.id).populate("customer");
        if (!foundPayment) {
            req.flash("error", "Payment not found");
            return res.redirect("/admin/customers");
        }
        res.render("paymentedit", { payment: foundPayment });
    } catch (err) {
        console.error("Error fetching Payment:", err);
        req.flash("error", "An error occurred");
        res.redirect("/admin/customers");
    }
});

//PAYMENT UPDATE ROUTE
router.put("/admin/payments/:id", isLoggedInAdmin, async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) {
            req.flash("error", "Payment not found");
            return res.redirect("/admin/customers");
        }

        const additionalPaid = Number(req.body.payment.paid);
        if (isNaN(additionalPaid) || additionalPaid <= 0) {
            req.flash("error", "Enter a valid paid amount");
            return res.redirect(`/admin/payments/${req.params.id}/edit`);
        }

        const oldPaid = payment.paid;
        const oldOutstanding = payment.outstanding;

        // Calculate new paid and cap it at the original amount
        let newPaidTotal = oldPaid + additionalPaid;
        if (newPaidTotal > payment.amount) {
            newPaidTotal = payment.amount;
        }

        const newOutstanding = payment.amount - newPaidTotal;

        // Only log if something actually changed
        const changes = [];
        if (oldPaid !== newPaidTotal) {
            changes.push({
                field: "paid",
                oldValue: oldPaid,
                newValue: newPaidTotal
            });
        }
        if (oldOutstanding !== newOutstanding) {
            changes.push({
                field: "outstanding",
                oldValue: oldOutstanding,
                newValue: newOutstanding
            });
        }

        payment.paid = newPaidTotal;
        payment.outstanding = newOutstanding;

        if (changes.length > 0) {
            payment.updateLogs.push({
                updatedBy: req.user.firstname,
                updatedAt: new Date(),
                changes
            });
        }

        await payment.save();
        req.flash("success", "Payment updated successfully");
        res.redirect(`/customers/${payment.customer}/paymentHistory`);
    } catch (err) {
        console.error("Error updating payment:", err);
        req.flash("error", "Failed to update payment");
        res.redirect("/admin/customers");
    }
});


//PAYMENT UPDATE LOGS
router.get("/admin/payments/:id/logs", isLoggedInAdmin, async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) {
            req.flash("error", "Payment not found");
            return res.redirect("/admin/customers");
        }

        res.render("paymentlog", { payment });
    } catch (err) {
        console.error("Error loading logs:", err);
        req.flash("error", "Unable to load logs");
        res.redirect("/admin/customers");
    }
});

//PAYMENT DELETE ROUTE
router.delete("/admin/payments/:id", isLoggedInAdmin, async (req, res) => {
    try {
        const payment = await Payment.findByIdAndDelete(req.params.id);
        if (!payment) {
            req.flash("error", "Payment not found");
            return res.redirect("/admin/customers");
        }
        req.flash("success", "Payment deleted successfully");
        res.redirect(`/customers/${payment.customer}/paymentHistory`);
    } catch (err) {
        console.error("Error deleting payment:", err);
        req.flash("error", "Failed to delete payment");
        res.redirect("/admin/customers");
    }
});

//! CLEAR CUSTOMER PAYMENT HISTORY
router.post('/customers/:id/removePaymentHistory', isLoggedInAdmin, async(req, res) => {
    const customerId = req.params.id;

    try {
        // Remove all purchase history for the customer
        await Payment.deleteMany({ customer: customerId });

        // Redirect back to the payment history page
        res.redirect(`/customers/${customerId}/paymentHistory`);
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }
});



// DELETE ROUTE
router.delete("/admin/products/:id", isLoggedInAdmin, async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        req.flash("success", "Product Deleted Successfully");
        res.redirect("/admin/products");
    } catch (err) {
        console.error("Error deleting product:", err);
        req.flash("error", "Failed to delete product");
        res.redirect("back");
    }
});

// USER DELETE ROUTE
router.delete("/admin/users/:id", isLoggedInAdmin, async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        req.flash("success", "User Deleted Successfully");
        res.redirect("/admin/products");
    } catch (err) {
        console.error("Error deleting user:", err);
        req.flash("error", "Failed to delete user");
        res.redirect("back");
    }
});

//Check if user logged out 
router.get('/check-session', (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return res.sendStatus(200); // Still logged in
  }
  res.sendStatus(401); // Logged out
});


// Middleware to check if user is logged in

function isLoggedIn(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    req.flash("error", "You have to be logged in");
    res.redirect("/login");
}

// Middleware to check if user is logged in as admin
function isLoggedInAdmin(req, res, next) {
    if (!req.user || req.user.key == null) {
        req.logout(function(err) {
            if (err) {
                return next(err);
            }
            req.flash("error", "You have to be logged in");
            return res.redirect('/admin/login'); 
        });
    } else {
        return next();
    }
}

module.exports = router;