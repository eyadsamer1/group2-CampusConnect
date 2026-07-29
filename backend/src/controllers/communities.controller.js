const db = require("../db/pool");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const recordInteraction = require("../utils/recordInteraction");
const { validatePost, assertNoErrors } = require("../utils/validators");

async function getCommunityOr404(communityId) {
  const result = await db.query("SELECT * FROM communities WHERE id = $1", [communityId]);
  if (!result.rows[0]) throw new AppError("Community not found.", 404);
  return result.rows[0];
}

async function isMember(userId, communityId) {
  if (!userId) return false;
  const result = await db.query(
    "SELECT 1 FROM memberships WHERE user_id = $1 AND community_id = $2",
    [userId, communityId]
  );
  return result.rows.length > 0;
}

async function memberCount(communityId) {
  const result = await db.query("SELECT COUNT(*)::int AS count FROM memberships WHERE community_id = $1", [
    communityId,
  ]);
  return result.rows[0].count;
}

// GET /api/communities
const listCommunities = asyncHandler(async (req, res) => {
  const communitiesResult = await db.query("SELECT * FROM communities ORDER BY name ASC");
  const membershipsResult = await db.query("SELECT user_id, community_id FROM memberships");

  const memberCounts = new Map();
  const myMemberships = new Set();
  membershipsResult.rows.forEach((m) => {
    memberCounts.set(m.community_id, (memberCounts.get(m.community_id) || 0) + 1);
    if (req.user && m.user_id === req.user.id) myMemberships.add(m.community_id);
  });

  const communities = communitiesResult.rows.map((c) => ({
    ...c,
    memberCount: memberCounts.get(c.id) || 0,
    isMember: myMemberships.has(c.id),
  }));

  res.status(200).json({ status: "success", results: communities.length, data: { communities } });
});

// GET /api/communities/:id
const getCommunity = asyncHandler(async (req, res) => {
  const communityId = Number(req.params.id);
  const community = await getCommunityOr404(communityId);
  const [count, member] = await Promise.all([
    memberCount(communityId),
    isMember(req.user && req.user.id, communityId),
  ]);
  res.status(200).json({
    status: "success",
    data: { community: { ...community, memberCount: count, isMember: member } },
  });
});

// POST /api/communities/:id/join
const joinCommunity = asyncHandler(async (req, res) => {
  const communityId = Number(req.params.id);
  await getCommunityOr404(communityId);

  const already = await isMember(req.user.id, communityId);
  if (already) {
    return res.status(200).json({ status: "success", data: { alreadyMember: true } });
  }

  await db.query(
    "INSERT INTO memberships (user_id, community_id) VALUES ($1, $2)",
    [req.user.id, communityId]
  );
  await recordInteraction({ userId: req.user.id, communityId, type: "joined" });

  res.status(201).json({ status: "success", data: { alreadyMember: false } });
});

// DELETE /api/communities/:id/join
const leaveCommunity = asyncHandler(async (req, res) => {
  const communityId = Number(req.params.id);
  await getCommunityOr404(communityId);

  await db.query("DELETE FROM memberships WHERE user_id = $1 AND community_id = $2", [
    req.user.id,
    communityId,
  ]);

  res.status(200).json({ status: "success", data: null });
});

// GET /api/communities/:id/posts
const listPostsForCommunity = asyncHandler(async (req, res) => {
  const communityId = Number(req.params.id);
  await getCommunityOr404(communityId);

  const result = await db.query(
    `SELECT p.*, u.username AS "authorUsername"
     FROM posts p
     JOIN users u ON u.id = p.user_id
     WHERE p.community_id = $1
     ORDER BY p.created_at DESC`,
    [communityId]
  );

  res.status(200).json({ status: "success", results: result.rows.length, data: { posts: result.rows } });
});

// POST /api/communities/:id/posts
const createPost = asyncHandler(async (req, res) => {
  const communityId = Number(req.params.id);
  await getCommunityOr404(communityId);

  const { title, body } = req.body || {};
  const errors = validatePost({ title, body });

  const member = await isMember(req.user.id, communityId);
  if (!member) errors.community = "You must join this community before posting in it.";

  assertNoErrors(errors);

  const result = await db.query(
    `INSERT INTO posts (title, body, user_id, community_id)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [title.trim(), body.trim(), req.user.id, communityId]
  );

  const post = { ...result.rows[0], authorUsername: req.user.username };
  res.status(201).json({ status: "success", data: { post } });
});

module.exports = {
  listCommunities,
  getCommunity,
  joinCommunity,
  leaveCommunity,
  listPostsForCommunity,
  createPost,
  isMember,
};
