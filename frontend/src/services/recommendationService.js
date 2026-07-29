// Recommendations now come from the real GET /api/recommendations endpoint,
// which computes suggestions from the interactions table in Postgres
// (Milestone 3 FR-6 — no hard-coded or random list). The co-occurrence
// logic that used to live here in the Milestone 2 mock layer now lives in
// backend/src/controllers/recommendations.controller.js.

import apiFetch from "./apiClient";

export async function getRecommendedCommunities(userId, limit = 5) {
  const data = await apiFetch(`/recommendations?limit=${limit}`);
  return data.communities;
}

export async function getRecommendedPosts(userId, limit = 5) {
  const data = await apiFetch(`/recommendations?limit=${limit}`);
  return data.posts;
}
