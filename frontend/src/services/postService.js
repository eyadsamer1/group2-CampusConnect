// Post CRUD (create + read + author/admin-scoped delete).
// Mirrors FR-8 (create post in a joined community), FR-9 (view community
// posts), FR-11/FR-12 (delete own content, or any content as admin), FR-18
// (created_at timestamps).

import { getTable, insertRow, deleteRow } from "../data/db";
import { isMember } from "./communityService";
import { recordInteraction } from "./interactionService";

const FAKE_LATENCY_MS = 100;
function delay(value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), FAKE_LATENCY_MS));
}

function withAuthor(post) {
  const author = getTable("users").find((u) => u.id === post.user_id);
  return { ...post, authorUsername: author ? author.username : "deleted user" };
}

export function validatePost({ title, body }) {
  const errors = {};
  if (!title || !title.trim()) errors.title = "Title is required.";
  else if (title.trim().length > 200) errors.title = "Title must be 200 characters or fewer.";

  if (!body || !body.trim()) errors.body = "Body is required.";

  return errors;
}

export async function getPostsByCommunity(communityId) {
  const posts = getTable("posts")
    .filter((p) => p.community_id === communityId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map(withAuthor);
  return delay(posts);
}

export async function getPostById(postId, viewerId = null) {
  const post = getTable("posts").find((p) => p.id === postId);
  if (!post) return delay(null);
  if (viewerId) {
    recordInteraction({ userId: viewerId, postId, type: "viewed" });
  }
  return delay(withAuthor(post));
}

export async function createPost({ title, body, userId, communityId }) {
  const errors = validatePost({ title, body });
  if (!isMember(userId, communityId)) {
    errors.community = "You must join this community before posting in it.";
  }
  if (Object.keys(errors).length > 0) {
    const err = new Error("Validation failed");
    err.fieldErrors = errors;
    throw err;
  }

  const post = insertRow("posts", {
    title: title.trim(),
    body: body.trim(),
    user_id: userId,
    community_id: communityId,
    created_at: new Date().toISOString(),
  });
  return delay(withAuthor(post));
}

export async function deletePost(postId, requestingUser) {
  const post = getTable("posts").find((p) => p.id === postId);
  if (!post) return delay(false);
  const canDelete = requestingUser.is_admin || post.user_id === requestingUser.id;
  if (!canDelete) {
    const err = new Error("Not authorized to delete this post.");
    throw err;
  }
  // Cascade: remove comments and interactions that reference this post,
  // mirroring the ON DELETE CASCADE foreign keys in the Postgres schema.
  getTable("comments")
    .filter((c) => c.post_id === postId)
    .forEach((c) => deleteRow("comments", c.id));
  getTable("interactions")
    .filter((i) => i.post_id === postId)
    .forEach((i) => deleteRow("interactions", i.id));
  deleteRow("posts", postId);
  return delay(true);
}

export async function getPostsByUser(userId) {
  const posts = getTable("posts")
    .filter((p) => p.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map(withAuthor);
  return delay(posts);
}
