import { useState } from 'react';
import axios from 'axios';

const initialFormState = {
  name: '',
  rollNumber: '',
  year: '',
  degree: '',
  project: '',
  hobbies: '',
  certificate: '',
  internship: '',
  aboutYourAim: ''
};

function AddMemberPage() {
  const [formData, setFormData] = useState(initialFormState);
  const [imageFile, setImageFile] = useState(null);
  const [selectedFileName, setSelectedFileName] = useState('No file selected');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files && event.target.files[0] ? event.target.files[0] : null;
    setImageFile(file);
    setSelectedFileName(file ? file.name : 'No file selected');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim() || !formData.rollNumber.trim()) {
      alert('Name and Roll Number are required.');
      return;
    }

    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('rollNumber', formData.rollNumber);
    payload.append('year', formData.year);
    payload.append('degree', formData.degree);
    payload.append('project', formData.project);
    payload.append('hobbies', formData.hobbies);
    payload.append('certificate', formData.certificate);
    payload.append('internship', formData.internship);
    payload.append('aboutYourAim', formData.aboutYourAim);

    if (imageFile) {
      payload.append('image', imageFile);
    }

    try {
      await axios.post('http://localhost:5001/members', payload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('Member added successfully!');
      setFormData(initialFormState);
      setImageFile(null);
      setSelectedFileName('No file selected');
      event.target.reset();
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to add member';
      alert(message);
    }
  };

  return (
    <div className="page-shell form-page">
      <div className="form-card">
        <h2 className="form-title">Add Team Member</h2>
        <form className="member-form" onSubmit={handleSubmit}>
          <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} />
          <input
            type="text"
            name="rollNumber"
            placeholder="Roll Number"
            value={formData.rollNumber}
            onChange={handleChange}
          />
          <input type="text" name="year" placeholder="Year" value={formData.year} onChange={handleChange} />
          <input type="text" name="degree" placeholder="Degree" value={formData.degree} onChange={handleChange} />
          <textarea
            name="project"
            placeholder="About Project"
            rows="4"
            value={formData.project}
            onChange={handleChange}
          />
          <input
            type="text"
            name="hobbies"
            placeholder="comma separated"
            value={formData.hobbies}
            onChange={handleChange}
          />
          <input
            type="text"
            name="certificate"
            placeholder="Certificate"
            value={formData.certificate}
            onChange={handleChange}
          />
          <input
            type="text"
            name="internship"
            placeholder="Internship"
            value={formData.internship}
            onChange={handleChange}
          />
          <textarea
            name="aboutYourAim"
            placeholder="About Your Aim"
            rows="4"
            value={formData.aboutYourAim}
            onChange={handleChange}
          />
          <div className="file-picker">
            <label htmlFor="image" className="file-picker-label">
              <span className="file-browse">Browse...</span>
              <span className="file-name">{selectedFileName}</span>
            </label>
            <input
              id="image"
              className="hidden-file-input"
              type="file"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
          <button type="submit" className="submit-button">
            SUBMIT
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddMemberPage;
