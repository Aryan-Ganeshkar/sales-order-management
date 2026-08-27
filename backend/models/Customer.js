const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Customer email is required"],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Customer phone is required"],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "Customer city is required"],
      trim: true,
    },
    assignedTo: {
      // Sales agent (User) responsible for this customer
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// Indexes to speed up search (name/email/phone) and city filter
customerSchema.index({ name: "text", email: "text", phone: "text" });
customerSchema.index({ city: 1 });
customerSchema.index({ assignedTo: 1 });

module.exports = mongoose.model("Customer", customerSchema);
