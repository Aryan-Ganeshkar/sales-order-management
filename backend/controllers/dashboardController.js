const asyncHandler = require("../utils/asyncHandler");
const Order = require("../models/Order");
const Customer = require("../models/Customer");
const Product = require("../models/Product");
const User = require("../models/User");

// @desc    Get summary stats for the dashboard cards
// @route   GET /api/dashboard/summary
// @access  Private
const getSummary = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    totalCustomers,
    totalProducts,
    pendingOrders,
    completedOrders,
    revenueResult,
    statusBreakdown,
  ] = await Promise.all([
    Order.countDocuments(),
    Customer.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments({ status: "Pending" }),
    Order.countDocuments({ status: "Completed" }),
    Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalOrders,
      totalRevenue: revenueResult[0]?.total || 0,
      totalCustomers,
      totalProducts,
      pendingOrders,
      completedOrders,
      statusBreakdown: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
    },
  });
});

// @desc    Get list of sales agents (users) for dropdowns
// @route   GET /api/dashboard/agents
// @access  Private
const getAgents = asyncHandler(async (req, res) => {
  const agents = await User.find().select("name email role");
  res.status(200).json({ success: true, data: agents });
});

module.exports = { getSummary, getAgents };
