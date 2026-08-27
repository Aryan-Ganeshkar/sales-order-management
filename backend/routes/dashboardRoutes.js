const express = require("express");
const { getSummary, getAgents } = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/summary", protect, getSummary);
router.get("/agents", protect, getAgents);

module.exports = router;
