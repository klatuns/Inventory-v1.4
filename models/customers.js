var mongoose = require("mongoose");
var passportLocalMongoose = require("passport-local-mongoose");
var Schema = mongoose.Schema;
var Model = mongoose.model;

var customerSchema = new Schema({
    name: String,
    tel: Number,
    address: String,

    _id: {
        type: mongoose.Schema.Types.ObjectId,
        auto: true,
        required: true,
    },

});

var Customer = Model("Customer", customerSchema);

module.exports = mongoose.model("Customer", customerSchema);