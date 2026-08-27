const asyncHandler = require("../utils/asyncHandler");
const Customer = require("../models/Customer");

// @desc    Get all customers (used to populate "Select Customer" dropdown,
//          and supports its own light search/pagination)
// @route   GET /api/customers
// @access  Private
const getCustomers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 50 } = req.query;

  const filter = {};
  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);

  const [data, totalRecords] = await Promise.all([
    Customer.find(filter)
      .select("name email phone city assignedTo")
      .sort({ name: 1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Customer.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data,
    pagination: {
      currentPage: pageNum,
      pageSize: limitNum,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limitNum) || 1,
    },
  });
});

module.exports = { getCustomers };
