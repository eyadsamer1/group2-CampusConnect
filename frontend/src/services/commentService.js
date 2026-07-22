// Comment CRUD. Mirrors FR-10 (add comment), FR-6 (comments shown in order
// made), FR-11/FR-12 (author/admin-scoped delete).

import { getTable, insertRow, deleteRow } from "../data/db";
import { recordInteraction } from "./interactionService";

const FAKE_LATENCY_MS = 100;
function delay(value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), FAKE_LATENCY_MS));
}

function withAuthor(comment) {
  const author = getTable("users").find((u) => u.id === comment.user_id);
  return { ...comment, authorUsername: author ? author.username : "deleted user" };
}

export function validateComment({ body }) {
  const errors = {};
  if (!body || !body.trim()) errors.body = "Comment cannot be empty.";
  return errors;
}

export async function getCommentsByPost(postId) {
  const comments = getTable("comments")
    .filter((c) => c.post_id === postId)
    // FR-6: display comments in the order they were made (oldest first).
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .map(withAuthor);
  return delay(comments);
}

export async function createComment({ body, userId, postId }) {
  const errors = validateComment({ body });
  if (Object.keys(errors).length > 0) {
    const err = new Error("Validation failed");
    err.fieldErrors = errors;
    throw err;
  }

  const comment = insertRow("comments", {
    body: body.trim(),
    user_id: userId,
    post_id: postId,
    created_at: new Date().toISOString(),
  });
  recordInteraction({ userId, postId, type: "commented" });
  return delay(withAuthor(comment));
}

export async function deleteComment(commentId, requestingUser) {
  const comment = getTable("comments").find((c) => c.id === commentId);
  if (!comment) return delay(false);
  const canDelete = requestingUser.is_admin || comment.user_id === requestingUser.id;
  if (!canDelete) {
    throw new Error("Not authorized to delete this comment.");
  }
  deleteRow("comments", commentId);
  return delay(true);
}

export async function getCommentsByUser(userId) {
  const comments = getTable("comments")
    .filter((c) => c.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map(withAuthor);
  return delay(comments);
}
