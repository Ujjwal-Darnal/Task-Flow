import { Link } from "react-router-dom";
import "../css/NotFoundPage.css";

function NotFoundPage() {
    return (
        <main className="not-found-page">
            <p className="error-code">404</p>

            <h1>Page not found</h1>

            <p className="error-message">
                The page you're looking for doesn't exist
                or has been moved.
            </p>

            <Link to="/" className="dashboard-link">
                Back to Dashboard
            </Link>
        </main>
    );
}

export default NotFoundPage;