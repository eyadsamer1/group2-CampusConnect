# Screens → Requirements Map

| Screen | File | Route | Functional requirement(s) satisfied |
|---|---|---|---|
| Register / Login | `src/pages/RegisterPage.jsx`, `src/pages/LoginPage.jsx` | `/register`, `/login` | FR-1 (account creation + auth), inline validation for missing fields, malformed email, password mismatch |
| Navigation shell | `src/components/NavBar.jsx` | (persistent, all routes) | Lets a logged-in student reach every screen; reflects logged-in state; hides protected links when logged out |
| Community Directory | `src/pages/CommunityDirectoryPage.jsx` | `/communities` | FR-4: browsable, searchable list of all communities with name/description and join/leave |
| Community Page | `src/pages/CommunityPage.jsx` | `/communities/:id` | FR-4/FR-5: single community's post feed, member count, "New post" entry point |
| Post Detail | `src/pages/PostDetailPage.jsx` | `/posts/:id` | FR-6: full post body + ordered comment thread with add-comment form; FR-7 (delete own content) |
| Create Post | `src/pages/CreatePostPage.jsx` | `/communities/:id/new-post` | FR-5: form scoped to a specific community, client-side validation before submission |
| Profile Page | `src/pages/ProfilePage.jsx` | `/profile` | Logged-in user's own posts, comments, and joined communities in one place; delete own content (FR-7) |
| Recommendations | `src/pages/RecommendationsPage.jsx` | `/recommendations` | FR-9: dedicated panel, separated from the plain directory, that visibly differs per user based on interaction history |

## Functional requirements checklist (Milestone 2 brief numbering)

1. **Register with validation** — `RegisterPage.jsx` + `authService.validateRegistration` (missing fields, malformed email format via regex).
2. **Login persists across refresh** — `AuthContext` hydrates from `authService.getSessionUser()`, backed by a `localStorage` session token.
3. **Protected routes redirect to login** — `components/ProtectedRoute.jsx` wraps every authenticated route in `App.jsx`.
4. **Community list with join/leave** — `CommunityDirectoryPage.jsx` + `communityService.joinCommunity/leaveCommunity`.
5. **Create post inside a joined community** — `CreatePostPage.jsx`; blocked with a message if the user hasn't joined that community.
6. **Comments in order + add comment** — `commentService.getCommentsByPost` sorts oldest-first; `PostDetailPage.jsx` comment form.
7. **Delete only own posts/comments** — delete buttons in `PostCard`, `CommentItem`, `ProfilePage` are only rendered when `user.is_admin || row.user_id === user.id`; `postService`/`commentService` re-check authorization before deleting.
8. **Interactions recorded in the database** — as of Milestone 3, this happens server-side: `backend/src/utils/recordInteraction.js` writes a row on join (`POST /api/communities/:id/join`), view (`GET /api/posts/:id`), and comment (`POST /api/posts/:id/comments`). The frontend's old `interactionService.recordInteraction` is now a no-op (see `frontend/README.md`).
9. **Recommendations differ per user** — `recommendationService` scores candidates from each user's own joined communities + interaction history; try logging in as different seeded users to see this.
10. **Distinct empty states** — `components/EmptyState.jsx`, used for empty community lists, empty post feeds, empty comment threads, and empty recommendation panels.

## Non-functional requirements checklist

1. **375px viewport, no horizontal scroll/overlap** — mobile-first CSS in `index.css`, collapsible nav below 480px, single-column card grid on narrow screens.
2. **No full page reload between screens** — client-side routing via `react-router-dom`'s `BrowserRouter`/`Routes`.
3. **Inline validation within 300ms** — all form validation in `authService`, `postService`, `commentService` runs synchronously on submit; errors render in the same React commit, well under the budget.
4. **Components/pages/data-service folder separation** — `src/components`, `src/pages`, `src/services` + `src/data` are separate folders; there is no monolithic `App.jsx` containing screen logic.
