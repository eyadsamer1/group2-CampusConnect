// Community directory + membership management — now backed by the real API.
// Function signatures are unchanged from the Milestone 2 mock layer so no
// page/component needed to change, only this file.

import apiFetch from "./apiClient";

export async function getAllCommunities() {
  // userId is no longer needed as a parameter: the backend derives
  // "isMember" from the caller's own JWT (optionalAuth), so membership is
  // always computed for whoever is actually logged in.
  const data = await apiFetch("/communities");
  return data.communities;
}

export async function getCommunityById(communityId) {
  const data = await apiFetch(`/communities/${communityId}`);
  return data.community;
}

export async function getUserCommunities() {
  const data = await apiFetch("/users/me");
  return data.communities;
}

export async function joinCommunity(userId, communityId) {
  const data = await apiFetch(`/communities/${communityId}/join`, { method: "POST" });
  return data;
}

export async function leaveCommunity(userId, communityId) {
  await apiFetch(`/communities/${communityId}/join`, { method: "DELETE" });
  return true;
}
