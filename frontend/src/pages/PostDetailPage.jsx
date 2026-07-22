import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPostById, deletePost } from "../services/postService";
import { getCommentsByPost, createComment, deleteComment, validateComment } from "../services/commentService";
import CommentItem from "../components/CommentItem";
import EmptyState from "../components/EmptyState";
import FormField from "../components/FormField";

function formatDate(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Required screen: Post Detail.
// FR-9's sibling: a single post's full body + comment thread (ordered by
// creation, FR-6) with a form to add a new comment (FR-10), plus
// author/admin delete (FR-11/FR-12).
export default function PostDetailPage() {
  const { id } = useParams();
  const postId = Number(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentBody, setCommentBody] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    const [postData, commentData] = await Promise.all([
      getPostById(postId, user.id),
      getCommentsByPost(postId),
    ]);
    setPost(postData);
    setComments(commentData);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  async function handleAddComment(e) {
    e.preventDefault();
    const clientErrors = validateComment({ body: commentBody });
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      await createComment({ body: commentBody, userId: user.id, postId });
      setCommentBody("");
      const refreshed = await getCommentsByPost(postId);
      setComments(refreshed);
    } catch (err) {
      setErrors(err.fieldErrors || { form: "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm("Delete this comment?")) return;
    await deleteComment(commentId, user);
    const refreshed = await getCommentsByPost(postId);
    setComments(refreshed);
  }

  async function handleDeletePost() {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    await deletePost(postId, user);
    navigate(`/communities/${post.community_id}`, { replace: true });
  }

  if (loading) return <div className="page"><p>Loading post…</p></div>;
  if (!post) {
    return (
      <div className="page">
        <EmptyState icon="🚫" title="Post not found" message="It may have been removed." />
      </div>
    );
  }

  const canDeletePost = user.is_admin || post.user_id === user.id;

  return (
    <div className="page">
      <article className="post-detail">
        <h1>{post.title}</h1>
        <p className="card-meta">
          by {post.authorUsername} · {formatDate(post.created_at)}
        </p>
        <p className="post-body">{post.body}</p>
        {canDeletePost && (
          <button className="btn btn-danger" onClick={handleDeletePost}>
            Delete post
          </button>
        )}
      </article>

      <section className="comments-section">
        <h2>Comments</h2>
        {comments.length === 0 ? (
          <EmptyState icon="💬" title="No comments yet" message="Be the first to reply." />
        ) : (
          <ul className="comment-list">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                canDelete={user.is_admin || comment.user_id === user.id}
                onDelete={() => handleDeleteComment(comment.id)}
              />
            ))}
          </ul>
        )}

        <form className="comment-form" onSubmit={handleAddComment} noValidate>
          {errors.form && (
            <p className="field-error form-error" role="alert">
              {errors.form}
            </p>
          )}
          <FormField
            label="Add a comment"
            name="body"
            as="textarea"
            rows={3}
            value={commentBody}
            onChange={(e) => {
              setCommentBody(e.target.value);
              if (errors.body) setErrors((prev) => ({ ...prev, body: undefined }));
            }}
            error={errors.body}
          />
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Posting…" : "Post comment"}
          </button>
        </form>
      </section>

      <p className="back-link">
        <Link to={`/communities/${post.community_id}`}>&larr; Back to community</Link>
      </p>
    </div>
  );
}
