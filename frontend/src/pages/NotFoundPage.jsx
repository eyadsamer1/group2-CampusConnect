import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";

export default function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState icon="🧭" title="Page not found" message="Let's get you back on track." />
      <p className="back-link">
        <Link to="/">&larr; Back home</Link>
      </p>
    </div>
  );
}
