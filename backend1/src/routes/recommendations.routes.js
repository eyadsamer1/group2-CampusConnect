const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { getRecommendations } = require("../controllers/recommendations.controller");

const router = express.Router();

router.get("/", requireAuth, getRecommendations);

module.exports = router;
