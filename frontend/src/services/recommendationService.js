// Recommendation logic — mirrors FR-14 (recommend communities), FR-15
// (recommend posts), FR-16 (at least one community recommendation for a user
// with as few as one interaction). This is intentionally a simple
// co-occurrence approach, not a real ML model — Milestone 1's SRS explicitly
// scopes the *algorithm* out and only requires that the interaction data be
// captured correctly (which interactionService.js handles) and that a
// recommendation be produced from it.
//
// Approach for communities:
//   1. Find "similar users" — other users who share at least one joined
//      community with the current user.
//   2. Score every community the current user hasn't joined by how many
//      similar users have joined it.
//   3. Fall back to the platform's most-joined communities (excluding ones
//      already joined) if there's no overlap yet — this is what makes FR-16
//      hold even for a brand-new user with a single interaction.
//
// Approach for posts:
//   1. Candidate posts = posts in communities the user has joined that they
//      have not already viewed or commented on.
//   2. Score by comment count (a simple popularity/engagement signal) and
//      recency.
//   3. Fall back to the platform's most-commented recent posts if the user
//      hasn't joined anything yet.

import { getTable } from "../data/db";

const FAKE_LATENCY_MS = 150;
function delay(value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), FAKE_LATENCY_MS));
}

function getJoinedCommunityIds(userId) {
  return new Set(
    getTable("memberships")
      .filter((m) => m.user_id === userId)
      .map((m) => m.community_id)
  );
}

export async function getRecommendedCommunities(userId, limit = 5) {
  const communities = getTable("communities");
  const memberships = getTable("memberships");
  const joined = getJoinedCommunityIds(userId);

  // Similar users: anyone who shares at least one joined community.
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
    // Fallback / top-up: most-joined communities overall, excluding ones the
    // user already joined or that are already in the ranked list.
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

  const results = ranked.slice(0, limit).map(({ communityId, score }) => {
    const community = communities.find((c) => c.id === communityId);
    return {
      ...community,
      memberCount: memberships.filter((m) => m.community_id === communityId).length,
      recommendationScore: score,
      reason:
        score > 0
          ? "Popular with students in your communities"
          : "Popular on CampusConnect",
    };
  });

  return delay(results);
}

export async function getRecommendedPosts(userId, limit = 5) {
  const posts = getTable("posts");
  const comments = getTable("comments");
  const interactions = getTable("interactions");
  const users = getTable("users");
  const joined = getJoinedCommunityIds(userId);

  const seenPostIds = new Set(
    interactions
      .filter((i) => i.user_id === userId && i.post_id != null)
      .map((i) => i.post_id)
  );

  const commentCount = (postId) => comments.filter((c) => c.post_id === postId).length;

  let candidates = posts.filter(
    (p) => joined.has(p.community_id) && !seenPostIds.has(p.id)
  );

  if (candidates.length === 0) {
    // Fallback: most-commented recent posts platform-wide, still excluding
    // anything the user has already interacted with.
    candidates = posts.filter((p) => !seenPostIds.has(p.id));
  }

  const ranked = candidates
    .map((p) => ({ post: p, score: commentCount(p.id) }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.post.created_at) - new Date(a.post.created_at);
    })
    .slice(0, limit)
    .map(({ post, score }) => {
      const author = users.find((u) => u.id === post.user_id);
      const community = getTable("communities").find((c) => c.id === post.community_id);
      return {
        ...post,
        authorUsername: author ? author.username : "deleted user",
        communityName: community ? community.name : "unknown community",
        commentCount: score,
      };
    });

  return delay(ranked);
}
