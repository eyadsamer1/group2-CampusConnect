// Community directory + membership management.
// Mirrors FR-5 (browse all), FR-6/FR-7 (join/leave), FR-17 (no duplicate join).

import { getTable, insertRow, deleteRow } from "../data/db";
import { recordInteraction } from "./interactionService";

const FAKE_LATENCY_MS = 100;
function delay(value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), FAKE_LATENCY_MS));
}

export function getMemberCount(communityId) {
  return getTable("memberships").filter((m) => m.community_id === communityId).length;
}

export function isMember(userId, communityId) {
  if (!userId) return false;
  return getTable("memberships").some(
    (m) => m.user_id === userId && m.community_id === communityId
  );
}

export async function getAllCommunities(userId = null) {
  const communities = getTable("communities").map((c) => ({
    ...c,
    memberCount: getMemberCount(c.id),
    isMember: isMember(userId, c.id),
  }));
  return delay(communities);
}

export async function getCommunityById(communityId, userId = null) {
  const community = getTable("communities").find((c) => c.id === communityId);
  if (!community) return delay(null);
  return delay({
    ...community,
    memberCount: getMemberCount(community.id),
    isMember: isMember(userId, community.id),
  });
}

export async function getUserCommunities(userId) {
  const membershipRows = getTable("memberships").filter((m) => m.user_id === userId);
  const communities = getTable("communities");
  const joined = membershipRows
    .map((m) => communities.find((c) => c.id === m.community_id))
    .filter(Boolean);
  return delay(joined);
}

export async function joinCommunity(userId, communityId) {
  if (isMember(userId, communityId)) {
    // FR-17: prevent joining the same community more than once.
    return delay({ alreadyMember: true });
  }
  insertRow("memberships", {
    user_id: userId,
    community_id: communityId,
    joined_at: new Date().toISOString(),
  });
  recordInteraction({ userId, communityId, type: "joined" });
  return delay({ alreadyMember: false });
}

export async function leaveCommunity(userId, communityId) {
  const membership = getTable("memberships").find(
    (m) => m.user_id === userId && m.community_id === communityId
  );
  if (!membership) return delay(false);
  deleteRow("memberships", membership.id);
  return delay(true);
}
