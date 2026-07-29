// Comment CRUD against the real API. GET /api/posts/:id (see postService.js)
// is the only endpoint the backend exposes for reading a post's comments,
// so getCommentsByPost calls that same endpoint and just returns the
// comments half of it — this keeps PostDetailPage's existing
// Promise.all([getPostById, getCommentsByPost]) call shape unchanged, at
// the cost of one duplicate request per page load, which is an acceptable
// trade for not having to touch any component in this milestone.

import apiFetch from "./apiClient";

export function validateComment({ body }) {
  const errors = {};
  if (!body || !body.trim()) errors.body = "Comment cannot be empty.";
  return errors;
}

export async function getCommentsByPost(postId) {
  const data = await apiFetch(`/posts/${postId}`);
  return data.comments;
}

export async function createComment({ body, userId, postId }) {
  const errors = validateComment({ body });
  if (Object.keys(errors).length > 0) {
    const err = new Error("Validation failed");
    err.fieldErrors = errors;
    throw err;
  }

  const data = await apiFetch(`/posts/${postId}/comments`, {
    method: "POST",
    body: { body: body.trim() },
  });
  return data.comment;
}

export async function deleteComment(commentId) {
  await apiFetch(`/comments/${commentId}`, { method: "DELETE" });
  return true;
}

export async function getCommentsByUser() {
  const data = await apiFetch("/users/me");
  return data.comments;
}
