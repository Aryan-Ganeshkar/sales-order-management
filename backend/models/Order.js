const mongoose = require("mongoose");

/**
 * OrderItem is modeled as an embedded subdocument inside Order instead of
 * a separate top-level collection. This is a deliberate MongoDB design
 * choice (documented in README "Assumptions"):
 *   - An order and its line items are always read/written together.
 *   - Embedding avoids an extra $lookup on every order-list/detail query.
 *   - "price" is copied from the Product at the time of purchase, so a
 *     later change to Product.price never changes historical order totals.
 * If line items needed to be queried independently at large scale, this
 * could be split into a separate OrderItem collection referencing Order.
 */
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: {
      // snapshot of product name at time of order (in case product is renamed/deleted)
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
    },
    price: {
      // snapshot of unit price at time of order - never recalculated from Product
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Order must belong to a customer"],
    },
    createdBy: {
      // sales agent who created / owns this order
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Order must have a sales agent"],
    },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Completed", "Cancelled"],
      default: "Pending",
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "Order must contain at least one item",
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true } // createdAt = order date
);

// --- Indexes for fast search/filter/sort on a large (1M+) orders collection ---
orderSchema.index({ customer: 1 });
orderSchema.index({ createdBy: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ totalAmount: 1 });
// Compound index supporting the common "filter by status + sort by date" query
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
