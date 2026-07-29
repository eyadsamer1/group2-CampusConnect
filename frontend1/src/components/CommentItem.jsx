function formatDate(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function CommentItem({ comment, canDelete, onDelete }) {
  return (
    <li className="comment-item">
      <div className="comment-header">
        <span className="comment-author">{comment.authorUsername}</span>
        <span className="comment-date">{formatDate(comment.created_at)}</span>
      </div>
      <p className="comment-body">{comment.body}</p>
      {canDelete && (
        <button className="btn btn-danger btn-small" onClick={onDelete}>
          Delete
        </button>
      )}
    </li>
  );
}
