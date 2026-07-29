// A distinct, friendly empty state — used instead of a blank screen or raw
// error whenever a community has no posts, a post has no comments, or a
// user has no personalized recommendations yet (FR-10 / done-criteria item).

export default function EmptyState({ icon = "\u{1F4ED}", title, message }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">{icon}</div>
      <p className="empty-state-title">{title}</p>
      {message && <p className="empty-state-message">{message}</p>}
    </div>
  );
}
