const mongoose = require("mongoose");
const Order = require("../models/Order");
const Customer = require("../models/Customer");

const ALLOWED_SORT_FIELDS = {
  totalAmount: "totalAmount",
  orderDate: "createdAt",
  createdAt: "createdAt",
  status: "status",
  // Sorting by customer name requires the joined customer field name (see below)
  customerName: "customerInfo.name",
};

/**
 * Builds and runs the aggregation pipeline that powers GET /api/orders:
 * search + filters + sort + server-side pagination, all done in MongoDB
 * so we never pull more documents into Node than a single page needs.
 */
const getOrders = async (query) => {
  const {
    search,
    status,
    city,
    salesAgent,
    minAmount,
    maxAmount,
    dateFrom,
    dateTo,
    sortBy = "createdAt",
    order = "desc",
    page = 1,
    limit = 20,
  } = query;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100); // cap page size at 100
  const skip = (pageNum - 1) * limitNum;

  const pipeline = [];

  // --- Joins: bring in customer + sales agent details for search/filter/display ---
  pipeline.push(
    {
      $lookup: {
        from: "customers",
        localField: "customer",
        foreignField: "_id",
        as: "customerInfo",
      },
    },
    { $unwind: "$customerInfo" },
    {
      $lookup: {
        from: "users",
        localField: "createdBy",
        foreignField: "_id",
        as: "agentInfo",
      },
    },
    { $unwind: "$agentInfo" }
  );

  // --- Match stage: search + filters (applied at DB level, not in React) ---
  const match = {};

  if (search) {
    const regex = new RegExp(search, "i");
    match.$or = [
      { "customerInfo.name": regex },
      { "customerInfo.email": regex },
      { "customerInfo.phone": regex },
      // Allow searching by order id if a valid ObjectId string is provided
      ...(mongoose.Types.ObjectId.isValid(search)
        ? [{ _id: new mongoose.Types.ObjectId(search) }]
        : []),
    ];
  }

  if (status) match.status = status;
  if (city) match["customerInfo.city"] = new RegExp(`^${city}$`, "i");
  if (salesAgent) match.createdBy = new mongoose.Types.ObjectId(salesAgent);

  if (minAmount || maxAmount) {
    match.totalAmount = {};
    if (minAmount) match.totalAmount.$gte = Number(minAmount);
    if (maxAmount) match.totalAmount.$lte = Number(maxAmount);
  }

  if (dateFrom || dateTo) {
    match.createdAt = {};
    if (dateFrom) match.createdAt.$gte = new Date(dateFrom);
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      match.createdAt.$lte = end;
    }
  }

  if (Object.keys(match).length) {
    pipeline.push({ $match: match });
  }

  // --- Sort stage ---
  const sortField = ALLOWED_SORT_FIELDS[sortBy] || "createdAt";
  const sortDirection = order === "asc" ? 1 : -1;
  pipeline.push({ $sort: { [sortField]: sortDirection, _id: 1 } });

  // --- Facet: get paginated data + total count in a single round trip ---
  pipeline.push({
    $facet: {
      data: [
        { $skip: skip },
        { $limit: limitNum },
        {
          $project: {
            status: 1,
            totalAmount: 1,
            items: 1,
            createdAt: 1,
            "customerInfo._id": 1,
            "customerInfo.name": 1,
            "customerInfo.city": 1,
            "agentInfo._id": 1,
            "agentInfo.name": 1,
          },
        },
      ],
      totalCount: [{ $count: "count" }],
    },
  });

  const result = await Order.aggregate(pipeline);
  const data = result[0]?.data || [];
  const totalRecords = result[0]?.totalCount[0]?.count || 0;
  const totalPages = Math.ceil(totalRecords / limitNum) || 1;

  return {
    data: data.map((o) => ({
      orderId: o._id,
      customerName: o.customerInfo?.name,
      customerCity: o.customerInfo?.city,
      salesAgent: o.agentInfo?.name,
      totalAmount: o.totalAmount,
      itemCount: (o.items || []).length,
      status: o.status,
      orderDate: o.createdAt,
    })),
    pagination: {
      currentPage: pageNum,
      pageSize: limitNum,
      totalRecords,
      totalPages,
    },
  };
};

/**
 * Task A - Top 10 customers by total amount spent.
 * $group + $sum on orders, $sort desc, $limit 10, then $lookup customer name.
 */
const getTopCustomers = async () => {
  return Order.aggregate([
    { $match: { status: { $ne: "Cancelled" } } },
    {
      $group: {
        _id: "$customer",
        totalSpent: { $sum: "$totalAmount" },
      },
    },
    { $sort: { totalSpent: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: "customers",
        localField: "_id",
        foreignField: "_id",
        as: "customer",
      },
    },
    { $unwind: "$customer" },
    {
      $project: {
        _id: 0,
        customerId: "$customer._id",
        customerName: "$customer.name",
        totalSpent: 1,
      },
    },
  ]);
};

/**
 * Task B - Customers with no orders in the last 30 days, INCLUDING
 * customers who have never ordered at all.
 * Implemented with $lookup (customer -> their orders) + $filter for recency.
 */
const getCustomersWithNoRecentOrders = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  return Customer.aggregate([
    {
      $lookup: {
        from: "orders",
        localField: "_id",
        foreignField: "customer",
        as: "orders",
      },
    },
    {
      $addFields: {
        recentOrders: {
          $filter: {
            input: "$orders",
            as: "o",
            cond: { $gte: ["$$o.createdAt", thirtyDaysAgo] },
          },
        },
      },
    },
    // Keep customers with zero orders at all, OR zero orders in the last 30 days
    { $match: { recentOrders: { $size: 0 } } },
    {
      $project: {
        _id: 1,
        name: 1,
        email: 1,
        city: 1,
        lastOrderDate: { $max: "$orders.createdAt" },
        totalOrders: { $size: "$orders" },
      },
    },
    { $sort: { name: 1 } },
  ]);
};

/**
 * Task C - Per sales-agent performance: total customers, total orders, total revenue.
 */
const getSalesAgentPerformance = async () => {
  return Order.aggregate([
    {
      $group: {
        _id: "$createdBy",
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: "$totalAmount" },
        customers: { $addToSet: "$customer" },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "agent",
      },
    },
    { $unwind: "$agent" },
    {
      $project: {
        _id: 0,
        agentId: "$agent._id",
        agentName: "$agent.name",
        totalCustomers: { $size: "$customers" },
        totalOrders: 1,
        totalRevenue: 1,
      },
    },
    { $sort: { totalRevenue: -1 } },
  ]);
};

module.exports = {
  getOrders,
  getTopCustomers,
  getCustomersWithNoRecentOrders,
  getSalesAgentPerformance,
};
