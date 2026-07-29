// Post CRUD against the real API. Server-side validation and the
// "must be a member to post" / "must be the author to delete" rules are now
// enforced by the backend (Milestone 3 FR-3/FR-4) — the client-side checks
// below are kept only so the UI can show an inline error immediately
// instead of waiting on a round trip.

import apiFetch from "./apiClient";

export function validatePost({ title, body }) {
  const errors = {};
  if (!title || !title.trim()) errors.title = "Title is required.";
  else if (title.trim().length > 200) errors.title = "Title must be 200 characters or fewer.";

  if (!body || !body.trim()) errors.body = "Body is required.";

  return errors;
}

export async function getPostsByCommunity(communityId) {
  const data = await apiFetch(`/communities/${communityId}/posts`);
  return data.posts;
}

export async function getPostById(postId) {
  // GET /api/posts/:id also records a "viewed" interaction server-side for
  // the logged-in caller (Milestone 3 FR-5) — nothing else to do here.
  const data = await apiFetch(`/posts/${postId}`);
  return data.post;
}

export async function createPost({ title, body, userId, communityId }) {
  const errors = validatePost({ title, body });
  if (Object.keys(errors).length > 0) {
    const err = new Error("Validation failed");
    err.fieldErrors = errors;
    throw err;
  }

  const data = await apiFetch(`/communities/${communityId}/posts`, {
    method: "POST",
    body: { title: title.trim(), body: body.trim() },
  });
  return data.post;
}

export async function deletePost(postId) {
  await apiFetch(`/posts/${postId}`, { method: "DELETE" });
  return true;
}

export async function getPostsByUser() {
  const data = await apiFetch("/users/me");
  return data.posts;
}
