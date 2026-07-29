const db = require("../db/pool");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const recordInteraction = require("../utils/recordInteraction");

// GET /api/posts/:id  (optionalAuth — records a "viewed" interaction only
// when the requester is logged in, since an interaction always needs a
// user_id per the schema's NOT NULL constraint)
const getPost = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);

  const postResult = await db.query(
    `SELECT p.*, u.username AS "authorUsername"
     FROM posts p
     JOIN users u ON u.id = p.user_id
     WHERE p.id = $1`,
    [postId]
  );
  const post = postResult.rows[0];
  if (!post) throw new AppError("Post not found.", 404);

  const commentsResult = await db.query(
    `SELECT c.*, u.username AS "authorUsername"
     FROM comments c
     JOIN users u ON u.id = c.user_id
     WHERE c.post_id = $1
     ORDER BY c.created_at ASC`,
    [postId]
  );

  if (req.user) {
    await recordInteraction({ userId: req.user.id, postId, type: "viewed" });
  }

  res.status(200).json({ status: "success", data: { post, comments: commentsResult.rows } });
});

// DELETE /api/posts/:id  (author or admin only — FR-4)
const deletePost = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);
  const result = await db.query("SELECT * FROM posts WHERE id = $1", [postId]);
  const post = result.rows[0];
  if (!post) throw new AppError("Post not found.", 404);

  const canDelete = req.user.is_admin || post.user_id === req.user.id;
  if (!canDelete) throw new AppError("You can only delete your own posts.", 403);

  // Comments/interactions referencing this post cascade via the schema's
  // ON DELETE CASCADE foreign keys — one DELETE is enough (FR-8).
  await db.query("DELETE FROM posts WHERE id = $1", [postId]);

  res.status(200).json({ status: "success", data: null });
});

module.exports = { getPost, deletePost };
