var mongoose = require("mongoose");

var Schema = mongoose.Schema;
var Model = mongoose.model;
//Product Schema

var productSchema = new Schema ({
   code: String,
   name: String,
   description: String,
   price: Number,
   quantity: Number,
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
        updatedAt: { type: Date, default: Date.now }
      }
    ],
    category: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Category",
  required: true
}
}, {
    timestamps: { createdAt: "Time" }
  
   
});

var Product = Model("Product", productSchema);

module.exports = mongoose.model("Product", productSchema);