import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function ViewMembersPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await axios.get('http://localhost:5001/api/members');
        setMembers(response.data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Failed to load members');
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  return (
    <div className="page-shell">
      <div className="view-page">
        <h2 className="section-title view-title">MEET OUR AMAZING TEAM</h2>
        {loading && <p className="status-text">Loading members...</p>}
        {error && <p className="status-text error-text">{error}</p>}
        {!loading && !error && members.length === 0 && <p className="status-text">No members added yet.</p>}
        {!loading && !error && (
          <div className="members-grid">
            {members.map((member) => (
              <div className="member-card" key={member._id}>
                {member.image ? (
                  <img
                    className="member-image"
                    src={`http://localhost:5001/uploads/${member.image}`}
                    alt={member.name}
                  />
                ) : (
                  <div className="member-image-placeholder">No Image</div>
                )}
                <div className="member-card-body">
                  <h3 className="member-name">{member.name}</h3>
                  <p className="member-roll">{member.rollNumber}</p>
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => navigate(`/members/${member._id}`)}
                  >
                    VIEW DETAILS
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewMembersPage;
