import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { validateLogin } from "../services/authService";
import FormField from "../components/FormField";

// Required screen: Register / Login.
// FR-1/FR-3-ish: account authentication with visible validation errors.
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/communities";

  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    // Clear the field's error the moment the user starts fixing it.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErrors = validateLogin(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setErrors(err.fieldErrors || { form: "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <h1>Log in</h1>
        <p className="auth-subtitle">Welcome back to CampusConnect.</p>

        {errors.form && (
          <p className="field-error form-error" role="alert">
            {errors.form}
          </p>
        )}

        <FormField
          label="Username or email"
          name="identifier"
          value={form.identifier}
          onChange={handleChange}
          error={errors.identifier}
          autoComplete="username"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? "Logging in…" : "Log in"}
        </button>

        <p className="auth-switch">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>

        <p className="auth-hint">
          Try <code>salahh</code> / <code>password123</code> to explore with seed data.
        </p>
      </form>
    </div>
  );
}
