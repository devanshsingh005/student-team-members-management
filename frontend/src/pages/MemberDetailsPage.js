import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

function MemberDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const response = await axios.get(`http://localhost:5001/api/members/${id}`);
        setMember(response.data);
      } catch (requestError) {
        if (requestError.response?.status === 404) {
          setError('Member not found');
        } else {
          setError(requestError.response?.data?.message || 'Failed to load member details');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [id]);

  return (
    <div className="page-shell details-page">
      <div className="details-card">
        <button type="button" className="back-button" onClick={() => navigate('/view')}>
          Back
        </button>
        {loading && <p className="status-text">Loading member details...</p>}
        {error && <p className="status-text error-text">{error}</p>}
        {!loading && !error && member && (
          <>
            {member.image ? (
              <img
                className="details-image"
                src={`http://localhost:5001/uploads/${member.image}`}
                alt={member.name}
              />
            ) : (
              <div className="details-image-placeholder">No Image</div>
            )}
            <h2 className="details-name">{member.name}</h2>
            <p className="details-meta">
              {(member.degree || 'Degree not provided') + ' - ' + (member.year || 'Year not provided')}
            </p>
            <div className="details-list">
              <p className="details-row">
                <strong>Roll Number:</strong> {member.rollNumber || 'N/A'}
              </p>
              <p className="details-row">
                <strong>Project:</strong> {member.project || 'N/A'}
              </p>
              <p className="details-row">
                <strong>Certificate:</strong> {member.certificate || 'N/A'}
              </p>
              <p className="details-row">
                <strong>Internship:</strong> {member.internship || 'N/A'}
              </p>
              <p className="details-row">
                <strong>About Your Aim:</strong> {member.aboutYourAim || 'N/A'}
              </p>
              <div className="hobbies-block">
                <strong>Hobbies:</strong>
                <div className="hobbies-list">
                  {member.hobbies && member.hobbies.length > 0 ? (
                    member.hobbies.map((hobby, index) => (
                      <span className="hobby-pill" key={`${hobby}-${index}`}>
                        {hobby}
                      </span>
                    ))
                  ) : (
                    <span className="empty-text">No hobbies listed</span>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default MemberDetailsPage;
