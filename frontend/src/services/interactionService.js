// Interaction logging — mirrors FR-13 (record join/view/comment interactions)
// and the `interactions` table's target_check constraint: exactly one of
// community_id / post_id is set per row, never both, never neither.

import { getTable, insertRow } from "../data/db";

export function recordInteraction({ userId, communityId = null, postId = null, type }) {
  if (!userId || !type) return null;
  if ((communityId == null) === (postId == null)) {
    // Enforce the same invariant as the Postgres CHECK constraint: exactly
    // one target, never both, never neither.
    throw new Error("An interaction must target exactly one community or post.");
  }
  return insertRow("interactions", {
    user_id: userId,
    community_id: communityId,
    post_id: postId,
    interaction_type: type,
    created_at: new Date().toISOString(),
  });
}

export function getInteractionsForUser(userId) {
  return getTable("interactions").filter((i) => i.user_id === userId);
}

export function getAllInteractions() {
  return getTable("interactions");
}
