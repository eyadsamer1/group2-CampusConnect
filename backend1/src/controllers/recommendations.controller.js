// GET /api/recommendations — personalized suggestions computed from the
// interactions/memberships tables in the real database (FR-6: no
// hard-coded or random list). This is the same co-occurrence approach used
// in the Milestone 2 mock layer, now running against real rows:
//
// Communities: find "similar users" (anyone who shares a joined community
// with the caller), score every community THEY joined that the caller
// hasn't, and fall back to the platform's most-joined communities if there
// isn't enough overlap yet (so a brand new user still gets suggestions).
//
// Posts: candidate posts are ones in communities the caller has joined
// that they haven't already viewed or commented on (per the interactions
// table), ranked by comment count and recency, falling back to
// platform-wide unseen posts if the caller hasn't joined anything yet.

const db = require("../db/pool");
const asyncHandler = require("../utils/asyncHandler");

const DEFAULT_LIMIT = 5;

async function recommendCommunities(userId, limit) {
  const [communitiesResult, membershipsResult] = await Promise.all([
    db.query("SELECT * FROM communities"),
    db.query("SELECT user_id, community_id FROM memberships"),
  ]);
  const communities = communitiesResult.rows;
  const memberships = membershipsResult.rows;

  const joined = new Set(
    memberships.filter((m) => m.user_id === userId).map((m) => m.community_id)
  );

  const similarUserIds = new Set(
    memberships
      .filter((m) => joined.has(m.community_id) && m.user_id !== userId)
      .map((m) => m.user_id)
  );

  const scoreByCommunity = new Map();
  memberships
    .filter((m) => similarUserIds.has(m.user_id) && !joined.has(m.community_id))
    .forEach((m) => {
      scoreByCommunity.set(m.community_id, (scoreByCommunity.get(m.community_id) || 0) + 1);
    });

  let ranked = [...scoreByCommunity.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([communityId, score]) => ({ communityId, score }));

  if (ranked.length < limit) {
    const alreadyRanked = new Set(ranked.map((r) => r.communityId));
    const memberCounts = new Map();
    memberships.forEach((m) => {
      memberCounts.set(m.community_id, (memberCounts.get(m.community_id) || 0) + 1);
    });
    const fallback = communities
      .filter((c) => !joined.has(c.id) && !alreadyRanked.has(c.id))
      .map((c) => ({ communityId: c.id, score: memberCounts.get(c.id) || 0 }))
      .sort((a, b) => b.score - a.score);
    ranked = ranked.concat(fallback);
  }

  const memberCountAll = new Map();
  memberships.forEach((m) => memberCountAll.set(m.community_id, (memberCountAll.get(m.community_id) || 0) + 1));

  return ranked.slice(0, limit).map(({ communityId, score }) => {
    const community = communities.find((c) => c.id === communityId);
    return {
      ...community,
      memberCount: memberCountAll.get(communityId) || 0,
      recommendationScore: score,
      reason: score > 0 ? "Popular with students in your communities" : "Popular on CampusConnect",
    };
  });
}

async function recommendPosts(userId, limit) {
  const [postsResult, commentsResult, interactionsResult, membershipsResult] = await Promise.all([
    db.query(
      `SELECT p.*, u.username AS "authorUsername", co.name AS "communityName"
       FROM posts p
       JOIN users u ON u.id = p.user_id
       JOIN communities co ON co.id = p.community_id`
    ),
    db.query("SELECT post_id FROM comments"),
    db.query("SELECT post_id FROM interactions WHERE user_id = $1 AND post_id IS NOT NULL", [userId]),
    db.query("SELECT community_id FROM memberships WHERE user_id = $1", [userId]),
  ]);

  const posts = postsResult.rows;
  const joined = new Set(membershipsResult.rows.map((m) => m.community_id));
  const seenPostIds = new Set(interactionsResult.rows.map((i) => i.post_id));

  const commentCount = new Map();
  commentsResult.rows.forEach((c) => commentCount.set(c.post_id, (commentCount.get(c.post_id) || 0) + 1));

  let candidates = posts.filter((p) => joined.has(p.community_id) && !seenPostIds.has(p.id));
  if (candidates.length === 0) {
    candidates = posts.filter((p) => !seenPostIds.has(p.id));
  }

  return candidates
    .map((p) => ({ post: p, score: commentCount.get(p.id) || 0 }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.post.created_at) - new Date(a.post.created_at);
    })
    .slice(0, limit)
    .map(({ post, score }) => ({ ...post, commentCount: score }));
}

const getRecommendations = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || DEFAULT_LIMIT;
  const [communities, posts] = await Promise.all([
    recommendCommunities(req.user.id, limit),
    recommendPosts(req.user.id, limit),
  ]);

  res.status(200).json({ status: "success", data: { communities, posts } });
});

module.exports = { getRecommendations };
