const asyncHandler = require("../utils/asyncHandler");
const Product = require("../models/Product");

// @desc    Get all products (used to populate "Add Product" rows in Create Order)
// @route   GET /api/products
// @access  Private
const getProducts = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 100 } = req.query;

  const filter = {};
  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [{ name: regex }, { category: regex }];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 500);

  const [data, totalRecords] = await Promise.all([
    Product.find(filter)
      .sort({ name: 1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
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

module.exports = { getProducts };
