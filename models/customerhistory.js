var mongoose = require("mongoose");
var passportLocalMongoose = require("passport-local-mongoose");
var Schema = mongoose.Schema;
var Model = mongoose.model;
var customerhistorySchema = new Schema({
    date: String,
    customer: String,
    paid: String,
    balance: String,
    outstanding: String
});

var Customerhistory = Model("Customerhistory", customerhistorySchema);

module.exports = mongoose.model("Customerhistory", customerhistorySchema);