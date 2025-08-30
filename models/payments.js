const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const paymentSchema = new Schema({
    amount: Number,
    paid: Number,
    outstanding: Number,
    updateLogs: [
      {
        updatedBy: String, // e.g., admin's firstname
        changes: [
         {
           field: String,
           oldValue: Schema.Types.Mixed,
           newValue: Schema.Types.Mixed
         }
       ],
        updatedAt: { type: Date, default: Date.now },
        updatedBy: String
      }
    ],
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer"
    },
}, {
    timestamps: { createdAt: "Time" }
});

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;