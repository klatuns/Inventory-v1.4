var express = require("express");
var router = express.Router();
var passport = require("passport");
var User = require("../models/user");
var Admin = require("../models/admin");
const { isLoggedInAdmin } = require("../middleware");
const SessionLog = require("../models/sessionlogs");
// const actionLogger = require("./middlewares/actionlogger");

//REGISTRATIONS
router.get("/admin/create_user", isLoggedInAdmin, function(req, res) {
    res.render("register");
});

//handling user sign up
router.post("/admin/create_user", function(req, res) {
    User.register(
        new User({
            username: req.body.username,
            firstname: req.body.firstname,
            lastname: req.body.lastname,
            tel: req.body.tel,
            role: "user",
        }),
        req.body.password,

        function(err, user) {
            if (err) {

                var error = err.message;
                console.log(error);
                return res.render("register", { error: error });
            } else {
                passport.authenticate("user")(req, res, function() {
                    res.redirect("/admin/users");
                });
            }
        }
    );
});
//login route
//render login form
router.get("/login", function(req, res) {
    res.render("login");
});


router.post("/login", function (req, res, next) {
    passport.authenticate("user", async function (err, user, info) {
        if (err) {
            req.flash("error", "Login error.");
            return next(err);
        }
        if (!user) {
            req.flash("error", "Invalid credentials.");
            return res.redirect("/login");
        }

        if (user.role !== "user") {
            req.flash("error", "Access Denied.");
            return res.redirect("/login");
        }

        req.logIn(user, async function (err) {
            if (err) return next(err);

            // ✅ Create session log
            const sessionLog = new SessionLog({
                userId: user._id,
                username: user.username,
                sessionId: req.sessionID,
                loginTime: new Date(),
                actions: []
            });

            await sessionLog.save();

            return res.redirect("/sale");
        });
    })(req, res, next);
});
//REGISTRATIONS

// ADMIN REGISTRATIONS PAGE
router.get("/admin/register", function(req, res) {
    res.render("accform", { Error: "Enter Password" });
});
router.post("/form", (req, res) => {
    var pass = req.body.pass;
    var inpPass = "inputpassword";
    if (pass === inpPass) {
        res.render("adminregister");
    } else {
        res.render("accform", { Error: error });
    }
});
//handling admin sign up
router.post("/admin/register", function(req, res) {
    Admin.register(
        new Admin({
            username: req.body.username,
            firstname: req.body.firstname,
            lastname: req.body.lastname,
            key: req.body.key,
            role: "admin",
        }),
        req.body.password,
        function(err, user) {
            if (err) {
                console.log(err);
                return res.render("adminregister", { error: err.message });
            } else {
                passport.authenticate("admin")(req, res, function() {
                    res.redirect("/admin");
                });
            }
        }
    );
});
//Admin login route
//render Admin login form
router.get("/admin/login", function(req, res) {
    res.render("adminlogin");
});
// login logic
router.post("/admin/login", function(req, res, next) {
    passport.authenticate("admin", function(err, user, info) {
        if (err) {
            console.error(err);
            req.flash("error", "Login failed. Please try again.");
            return next(err);
        }
        if (!user) {
            req.flash("error", "Invalid username or password.");
            return res.redirect("/admin/login");
        }
        if (user.role !== "admin") {
            req.flash("error", "Access Denied.");
            return res.redirect("/login");
        }
        

        if (Number(req.body.key) !== Number(user.key)) {
            // Invalid key, redirect to login page with a message
            return res.render("adminlogin", { error: "Invalid key. Please try again." });
        }

        req.logIn(user, function(err) {
            if (err) {
                console.log(err);
                return next(err);
            }


            req.flash("success", "Login successful. Welcome!");
            return res.redirect("/admin");
        });

    })(req, res, next);
});

// router.get("/logout", function(req, res) {
//     req.logout();
//     req.flash("error", "You have been logged out");
//     res.redirect("/login");
// });

// const SessionLog = require("../models/SessionLog"); // Make sure this is correctly referenced

// router.get("/logout", async function (req, res) {
//     try {
//         if (req.user && req.sessionID) {
//             // Update the session log with logout time
//             await SessionLog.findOneAndUpdate(
//                 { sessionId: req.sessionID },
//                 { logoutTime: new Date() }
//             );
//         }

//         // Proceed with logout
//         req.logout(function (err) {
//             if (err) {
//                 console.error("Logout error:", err);
//                 req.flash("error", "An error occurred while logging out.");
//                 return res.redirect("/sale");
//             }

//             // Destroy the session
//             req.session.destroy(() => {
//                 req.flash("error", "You have been logged out");
//                 res.redirect("/login");
//             });
//         });

//     } catch (err) {
//         console.error("Error during logout:", err);
//         req.flash("error", "Unexpected error during logout.");
//         res.redirect("/login");
//     }
// });

router.get("/logout", function(req, res) {
    const username = req.user.username;

    // Update session log in background
    SessionLog.findOneAndUpdate(
        { username, logoutTime: null },
        { logoutTime: new Date() }
    ).catch(err => console.error("Logout log update failed:", err));
req.logout(function(err) {
    if (err) {
        return next(err);
    }
    res.redirect("/login");
    req.flash("error", "You have been logged out");
    
});
});


module.exports = router;