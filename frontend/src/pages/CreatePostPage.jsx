import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getCommunityById } from "../services/communityService";
import { createPost, validatePost } from "../services/postService";
import FormField from "../components/FormField";

// Required screen: Create Post.
// FR-8: a form scoped to a specific community, with client-side validation
// before submission.
export default function CreatePostPage() {
  const { id } = useParams();
  const communityId = Number(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [community, setCommunity] = useState(null);
  const [form, setForm] = useState({ title: "", body: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getCommunityById(communityId, user.id).then(setCommunity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [communityId]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErrors = validatePost(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      const post = await createPost({ ...form, userId: user.id, communityId });
      navigate(`/posts/${post.id}`, { replace: true });
    } catch (err) {
      setErrors(err.fieldErrors || { form: "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  if (!community) return <div className="page"><p>Loading…</p></div>;

  if (!community.isMember) {
    return (
      <div className="page">
        <p className="hint-banner">
          You must join <strong>{community.name}</strong> before you can post in it.
        </p>
        <Link className="btn btn-secondary" to={`/communities/${communityId}`}>
          Go to community
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <h1>New post in {community.name}</h1>

        {errors.form && (
          <p className="field-error form-error" role="alert">
            {errors.form}
          </p>
        )}

        <FormField
          label="Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />
        <FormField
          label="Body"
          name="body"
          as="textarea"
          rows={6}
          value={form.body}
          onChange={handleChange}
          error={errors.body}
        />

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Posting…" : "Post"}
          </button>
          <Link className="btn btn-secondary" to={`/communities/${communityId}`}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
