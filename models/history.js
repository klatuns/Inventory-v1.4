const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const historySchema = new Schema({
  customer: {
    type: Schema.Types.ObjectId,
    ref: 'Customer',
    required: false
  },
  history: [{
    name: String,
    price: Number,
    quantity: Number,
    total: Number,
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product'
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category'
    }
  }],
  cashier: {
    type: String,
    required: true
  },
  receiptKey: {
    type: String,
    unique: true
  },
   paymentOption: {
    type: String,
    enum: ["cash", "transfer", "credit"], // allowed values
    required: false
  },
}, {
  timestamps: {
    createdAt: 'Time'
  }
});

const History = mongoose.model("History", historySchema);
module.exports = History;
