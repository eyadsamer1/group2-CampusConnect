const express = require("express");
const { requireAuth, optionalAuth } = require("../middleware/auth");
const {
  listCommunities,
  getCommunity,
  joinCommunity,
  leaveCommunity,
  listPostsForCommunity,
  createPost,
} = require("../controllers/communities.controller");

const router = express.Router();

router.get("/", optionalAuth, listCommunities);
router.get("/:id", optionalAuth, getCommunity);
router.post("/:id/join", requireAuth, joinCommunity);
router.delete("/:id/join", requireAuth, leaveCommunity);
router.get("/:id/posts", optionalAuth, listPostsForCommunity);
router.post("/:id/posts", requireAuth, createPost);

module.exports = router;
