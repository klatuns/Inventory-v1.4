const Admin = require("../models/admin");

//all middleware goes here
var middlewareObj = {};

middlewareObj.isLoggedIn = function(req, res, next){
    if (req.isAuthenticated() && req.user.role === "user") {
        return next();
    }
    req.flash("error", "You have to be logged in");
    res.redirect("/login");
};

middlewareObj.isLoggedInAdmin = 
function (req, res, next){
    if (req.isAuthenticated() && req.user.role === "user") {
        
        req.logout();
        res.redirect("/admin/login");
        
        
    } else {
        
        return next();
        
    }
  
   
}

module.exports = middlewareObj;