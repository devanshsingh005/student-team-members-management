import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <div className="page-shell home-page">
      <div className="home-panel">
        <p className="home-label">Manage Team</p>
        <h1 className="home-title">OUR TEAM DASHBOARD</h1>
        <p className="home-subtitle">Devansh Singh • Mukul Parashar • Rahul Arakeri</p>
        <p className="home-description">
          Manage member profiles, projects, and achievements in one place.
        </p>
        <div className="home-actions">
          <Link to="/add" className="button button-primary">
            Add Member
          </Link>
          <Link to="/view" className="button button-secondary">
            View Members
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
