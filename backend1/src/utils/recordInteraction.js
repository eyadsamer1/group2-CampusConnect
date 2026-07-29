// Shared helper for writing a row to the interactions table (FR-5).
// Mirrors the CHECK constraint in the schema: exactly one of
// community_id / post_id must be set, never both, never neither.

const db = require("../db/pool");

async function recordInteraction({ userId, communityId = null, postId = null, type }) {
  if ((communityId == null) === (postId == null)) {
    throw new Error("recordInteraction requires exactly one of communityId or postId.");
  }
  await db.query(
    `INSERT INTO interactions (user_id, community_id, post_id, interaction_type)
     VALUES ($1, $2, $3, $4)`,
    [userId, communityId, postId, type]
  );
}

module.exports = recordInteraction;
