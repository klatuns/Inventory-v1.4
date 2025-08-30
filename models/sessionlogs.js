// models/SessionLog.js
const mongoose = require("mongoose");

const sessionLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  username: String,
  sessionId: String,
  loginTime: { type: Date, default: Date.now },
  logoutTime: Date,
  actions: [
    {
      time: { type: Date, default: Date.now },
      method: String,
      route: String,
      description: String,
      data: mongoose.Schema.Types.Mixed
    }
  ],
  productsSold: [
    {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        quantity: Number,
        price: Number
    }
]

});

module.exports = mongoose.model("SessionLog", sessionLogSchema);
