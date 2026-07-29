const express = require("express");
const { requireAuth, optionalAuth } = require("../middleware/auth");
const { getPost, deletePost } = require("../controllers/posts.controller");
const { createComment } = require("../controllers/comments.controller");

const router = express.Router();

router.get("/:id", optionalAuth, getPost);
router.delete("/:id", requireAuth, deletePost);
router.post("/:id/comments", requireAuth, createComment);

module.exports = router;
