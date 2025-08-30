var express = require("express"),
    app = express(),
    bodyParser = require("body-parser"),
    $ = require("jquery"),
    flash = require("connect-flash"),
    User = require("./models/user"),
    Admin = require("./models/admin"),
    Product = require("./models/product"),
    History = require("./models/history"),
    mongoose = require("mongoose"),
    passport = require("passport"),
    LocalStrategy = require("passport-local"),
    methodOverride = require("method-override");
async function fetchData() {
  const fetch = (await import('node-fetch')).default;
  
}


const actionLogger = require("./middleware/actionlogger");



var productRoute = require("./routes/products"),
    indexRoutes = require("./routes/index");

passportLocalMongoose = require("passport-local-mongoose");

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(actionLogger);
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(methodOverride("_method"));
app.use(flash());
//"mongodb://localhost/inventory"
// mongodb://localhost:27017/inventory
//"mongodb+srv://klatuns:inventory123@inventory.lc1xu.gcp.mongodb.net/inventory?authSource=admin&replicaSet=Inventory-shard-0&w=majority&readPreference=primary&appname=MongoDB%20Compass&retryWrites=true&ssl=true"
mongoose.connect("mongodb://127.0.0.1:27017/inventory")
.then(() => console.log('Database connected successfully'))
  .catch(err => console.log(err));
// CONFIGURING PASSPORT
app.use(
    require("express-session")({
        secret: "this is a product",
        resave: false,
        saveUninitialized: false,
    })
);
var Schema = mongoose.Schema;
var Model = mongoose.model;

app.use(passport.initialize());
app.use(passport.session());
passport.use("user", new LocalStrategy(User.authenticate()));
passport.use("admin", new LocalStrategy(Admin.authenticate()));
passport.serializeUser(function(user, done) {
    done(null, user);
});

passport.deserializeUser(function(user, done) {
    if (user != null) done(null, user);
});

// passport.serializeUser(User.serializeUser());
// passport.deserializeUser(User.deserializeUser());

///admin login passport
// app.use(passport.initialize());
// app.use(passport.session());
// passport.use('admin', new LocalStrategy(Admin.authenticate()));
//MIDDLEWARE
app.use(function(req, res, next) {
    res.locals.currentUser = req.user;
    res.locals.error = req.flash("error");
    res.locals.success = req.flash("success");
    res.locals.info = req.flash("info");
    next();
});

// passport.serializeUser(Admin.serializeUser());
// passport.deserializeUser(Admin.deserializeUser());
app.use(indexRoutes);
app.use(productRoute);
// app.use(customerRoutes);

let port = process.env.PORT;
if (port == null || port == "") {
    port = 1234;
}
app.listen(port, "0.0.0.0", function(req, res) {
    console.log("THE PRODUCT SERVER IS RUNNING ON PORT 1234");
});