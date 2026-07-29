// DEPRECATED as of Milestone 3.
//
// In the Milestone 2 mock layer, this file wrote interaction rows directly
// from the frontend. Now that a real backend exists, the API itself writes
// interaction rows as a side effect of the relevant endpoints — joining a
// community (POST /api/communities/:id/join), viewing a post
// (GET /api/posts/:id), and commenting (POST /api/posts/:id/comments) —
// see backend/src/utils/recordInteraction.js. The frontend no longer needs
// to (and shouldn't) log interactions itself.
//
// This file is kept only so a stray import doesn't break the build; nothing
// in the app calls these functions anymore.

export function recordInteraction() {
  console.warn(
    "interactionService.recordInteraction is a no-op as of Milestone 3 — the backend records interactions automatically."
  );
  return null;
}
