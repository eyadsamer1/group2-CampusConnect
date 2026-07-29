const db = require("../db/pool");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const recordInteraction = require("../utils/recordInteraction");
const { validateComment, assertNoErrors } = require("../utils/validators");

// POST /api/posts/:id/comments
const createComment = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);
  const postResult = await db.query("SELECT id FROM posts WHERE id = $1", [postId]);
  if (!postResult.rows[0]) throw new AppError("Post not found.", 404);

  const { body } = req.body || {};
  const errors = validateComment({ body });
  assertNoErrors(errors);

  const result = await db.query(
    `INSERT INTO comments (body, user_id, post_id) VALUES ($1, $2, $3) RETURNING *`,
    [body.trim(), req.user.id, postId]
  );

  await recordInteraction({ userId: req.user.id, postId, type: "commented" });

  const comment = { ...result.rows[0], authorUsername: req.user.username };
  res.status(201).json({ status: "success", data: { comment } });
});

// DELETE /api/comments/:id  (author or admin only — FR-4)
const deleteComment = asyncHandler(async (req, res) => {
  const commentId = Number(req.params.id);
  const result = await db.query("SELECT * FROM comments WHERE id = $1", [commentId]);
  const comment = result.rows[0];
  if (!comment) throw new AppError("Comment not found.", 404);

  const canDelete = req.user.is_admin || comment.user_id === req.user.id;
  if (!canDelete) throw new AppError("You can only delete your own comments.", 403);

  await db.query("DELETE FROM comments WHERE id = $1", [commentId]);

  res.status(200).json({ status: "success", data: null });
});

module.exports = { createComment, deleteComment };
