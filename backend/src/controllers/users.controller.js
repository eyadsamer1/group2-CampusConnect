const db = require("../db/pool");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/users/me — the logged-in user's profile: their posts, comments,
// and joined communities, in one response.
const getMe = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [userResult, postsResult, commentsResult, communitiesResult] = await Promise.all([
    db.query("SELECT id, username, email, is_admin, created_at FROM users WHERE id = $1", [userId]),
    db.query(
      `SELECT p.*, u.username AS "authorUsername"
       FROM posts p JOIN users u ON u.id = p.user_id
       WHERE p.user_id = $1 ORDER BY p.created_at DESC`,
      [userId]
    ),
    db.query(
      `SELECT c.*, u.username AS "authorUsername"
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.user_id = $1 ORDER BY c.created_at DESC`,
      [userId]
    ),
    db.query(
      `SELECT co.* FROM communities co
       JOIN memberships m ON m.community_id = co.id
       WHERE m.user_id = $1 ORDER BY co.name ASC`,
      [userId]
    ),
  ]);

  res.status(200).json({
    status: "success",
    data: {
      user: userResult.rows[0],
      posts: postsResult.rows,
      comments: commentsResult.rows,
      communities: communitiesResult.rows,
    },
  });
});

module.exports = { getMe };
