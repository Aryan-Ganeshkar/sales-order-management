const express = require("express");
const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  topCustomers,
  inactiveCustomers,
  agentPerformance,
} = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // every order route requires authentication

// Reporting routes MUST come before "/:id" so "reports" isn't parsed as an order id
router.get("/reports/top-customers", topCustomers);
router.get("/reports/inactive-customers", inactiveCustomers);
router.get("/reports/agent-performance", agentPerformance);

router.get("/", getOrders);
router.post("/", createOrder);
router.get("/:id", getOrderById);
router.put("/:id/status", updateOrderStatus);

module.exports = router;
