const mongoose = require("mongoose");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const Order = require("../models/Order");
const Customer = require("../models/Customer");
const Product = require("../models/Product");
const orderService = require("../services/orderService");

const VALID_STATUSES = ["Pending", "Processing", "Completed", "Cancelled"];

// @desc    Get orders with search, filters, sorting, pagination
// @route   GET /api/orders
// @access  Private
const getOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getOrders(req.query);
  res.status(200).json({ success: true, ...result });
});

// @desc    Get a single order with full details
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid order ID");
  }

  const order = await Order.findById(id)
    .populate("customer", "name email phone city")
    .populate("createdBy", "name email role")
    .populate("items.product", "name category");

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  res.status(200).json({ success: true, data: order });
});

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { customer, createdBy, status, items } = req.body;

  if (!customer || !mongoose.Types.ObjectId.isValid(customer)) {
    throw new ApiError(400, "A valid customer is required");
  }
  if (!createdBy || !mongoose.Types.ObjectId.isValid(createdBy)) {
    throw new ApiError(400, "A valid sales agent is required");
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "Order must include at least one item");
  }

  const customerExists = await Customer.findById(customer);
  if (!customerExists) throw new ApiError(404, "Customer not found");

  // Validate every product, snapshot its current price + name onto the order item
  const productIds = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const preparedItems = items.map((item) => {
    if (!item.product || !mongoose.Types.ObjectId.isValid(item.product)) {
      throw new ApiError(400, "Invalid product ID in order items");
    }
    const product = productMap.get(item.product.toString());
    if (!product) {
      throw new ApiError(404, `Product not found: ${item.product}`);
    }
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ApiError(400, `Invalid quantity for product ${product.name}`);
    }
    return {
      product: product._id,
      productName: product.name,
      quantity,
      price: product.price, // snapshot price at time of order
    };
  });

  const totalAmount = preparedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (status && !VALID_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`);
  }

  const order = await Order.create({
    customer,
    createdBy,
    status: status || "Pending",
    items: preparedItems,
    totalAmount,
  });

  const populatedOrder = await order.populate([
    { path: "customer", select: "name city" },
    { path: "createdBy", select: "name" },
  ]);

  res.status(201).json({ success: true, data: populatedOrder });
});

// @desc    Update an order's status
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid order ID");
  }
  if (!status || !VALID_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`);
  }

  const order = await Order.findById(id);
  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  order.status = status;
  await order.save();

  res.status(200).json({ success: true, data: order });
});

// --- Reporting endpoints backed by orderService aggregations ---

// @desc    Top 10 customers by spend
// @route   GET /api/orders/reports/top-customers
const topCustomers = asyncHandler(async (req, res) => {
  const data = await orderService.getTopCustomers();
  res.status(200).json({ success: true, data });
});

// @desc    Customers with no orders in the last 30 days (or ever)
// @route   GET /api/orders/reports/inactive-customers
const inactiveCustomers = asyncHandler(async (req, res) => {
  const data = await orderService.getCustomersWithNoRecentOrders();
  res.status(200).json({ success: true, data });
});

// @desc    Sales agent performance report
// @route   GET /api/orders/reports/agent-performance
const agentPerformance = asyncHandler(async (req, res) => {
  const data = await orderService.getSalesAgentPerformance();
  res.status(200).json({ success: true, data });
});

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  topCustomers,
  inactiveCustomers,
  agentPerformance,
};
