# Student Team Members Management Application Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete MERN Student Team Members Management Application with image uploads, member listing, member details, shared CSS styling, and project documentation.

**Architecture:** Create a Node/Express backend with a Mongoose `Member` model, Multer-based image uploads to `backend/uploads`, and routes mounted on both `/api` and `/members`. Build a Create React App frontend with React Router pages for home, add, list, and details flows, and connect the pages to the backend through Axios.

**Tech Stack:** React.js, React Router DOM, Axios, Node.js, Express.js, MongoDB, Mongoose, Multer, plain CSS

---

## File Structure

- Create: `backend/package.json` — backend dependencies and startup script
- Create: `backend/server.js` — Express app, MongoDB connection, static uploads, route mounting
- Create: `backend/models/Member.js` — Mongoose schema for member data
- Create: `backend/routes/members.js` — Multer config and member API routes
- Create: `backend/uploads/.gitkeep` — keep upload directory present in repo structure without tracking uploaded files
- Create: `frontend/package.json` — frontend dependencies and CRA scripts
- Create: `frontend/public/index.html` — CRA HTML shell
- Create: `frontend/src/index.js` — React app bootstrap
- Create: `frontend/src/App.js` — router setup
- Create: `frontend/src/App.css` — shared global and page styles
- Create: `frontend/src/pages/HomePage.js` — landing page
- Create: `frontend/src/pages/AddMemberPage.js` — add-member form page
- Create: `frontend/src/pages/ViewMembersPage.js` — members grid page
- Create: `frontend/src/pages/MemberDetailsPage.js` — member detail page
- Create: `.gitignore` — ignore dependencies, logs, env files, and uploads
- Create: `README.md` — setup, API reference, testing notes

### Task 1: Scaffold the backend package and app shell

**Files:**
- Create: `backend/package.json`
- Create: `backend/server.js`
- Test: `backend/server.js`

- [ ] **Step 1: Write the backend package manifest**

```json
{
  "name": "student-team-members-management-backend",
  "version": "1.0.0",
  "private": true,
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.21.2",
    "mongoose": "^8.13.2",
    "multer": "^1.4.5-lts.1"
  }
}
```

- [ ] **Step 2: Create the Express server shell**

```js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const memberRoutes = require('./routes/members');

const app = express();
const PORT = 5000;
const MONGO_URI = 'mongodb://localhost:27017/teamdb';
const uploadsPath = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsPath));

app.use('/api', memberRoutes);
app.use('/members', memberRoutes);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error.message);
  });
```

- [ ] **Step 3: Install backend dependencies**

Run: `npm install`

Expected: `added` output showing `express`, `cors`, `mongoose`, and `multer` installed in `backend/node_modules`

- [ ] **Step 4: Start the backend once to validate the shell**

Run: `npm start`

Expected: if MongoDB is running, console shows `Connected to MongoDB` and `Server running on port 5000`; if MongoDB is not running, console shows `MongoDB connection error:` and the process exits without syntax errors

- [ ] **Step 5: Commit backend scaffold**

```bash
git add backend/package.json backend/server.js
git commit -m "feat: scaffold backend server"
```

### Task 2: Add the Member model and members API routes

**Files:**
- Create: `backend/models/Member.js`
- Create: `backend/routes/members.js`
- Modify: `backend/server.js`
- Create: `backend/uploads/.gitkeep`
- Test: `backend/routes/members.js`

- [ ] **Step 1: Write the `Member` model**

```js
const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    rollNumber: { type: String, required: true },
    year: { type: String, default: '' },
    degree: { type: String, default: '' },
    project: { type: String, default: '' },
    hobbies: { type: [String], default: [] },
    certificate: { type: String, default: '' },
    internship: { type: String, default: '' },
    aboutYourAim: { type: String, default: '' },
    image: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Member', memberSchema);
```

- [ ] **Step 2: Write the members router with Multer storage and all required routes**

```js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Member = require('../models/Member');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({ storage });

router.post('/members', upload.single('image'), async (req, res) => {
  try {
    const hobbies = req.body.hobbies
      ? req.body.hobbies.split(',').map((item) => item.trim()).filter(Boolean)
      : [];

    const member = new Member({
      name: req.body.name,
      rollNumber: req.body.rollNumber,
      year: req.body.year,
      degree: req.body.degree,
      project: req.body.project,
      hobbies,
      certificate: req.body.certificate,
      internship: req.body.internship,
      aboutYourAim: req.body.aboutYourAim,
      image: req.file ? req.file.filename : ''
    });

    const savedMember = await member.save();
    res.status(201).json(savedMember);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to add member' });
  }
});

router.get('/members', async (_req, res) => {
  try {
    const members = await Member.find({}, { name: 1, rollNumber: 1, degree: 1, image: 1 }).sort({
      createdAt: -1
    });

    const response = members.map((member) => ({
      _id: member._id,
      name: member.name,
      rollNumber: member.rollNumber,
      role: member.degree,
      image: member.image
    }));

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch members' });
  }
});

router.get('/members/:id', async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    return res.json(member);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch member' });
  }
});

module.exports = router;
```

- [ ] **Step 3: Update `backend/server.js` to keep the uploads path absolute and the route mounts unchanged**

```js
app.use('/uploads', express.static(uploadsPath));
app.use('/api', memberRoutes);
app.use('/members', memberRoutes);
```

- [ ] **Step 4: Add the upload directory keep-file**

```text

```

File: `backend/uploads/.gitkeep`

- [ ] **Step 5: Start the backend and verify the routes load without syntax errors**

Run: `npm start`

Expected: server starts successfully or reports only MongoDB connection status; no `Cannot find module` or router syntax errors

- [ ] **Step 6: Commit the API layer**

```bash
git add backend/models/Member.js backend/routes/members.js backend/server.js backend/uploads/.gitkeep
git commit -m "feat: add member api routes"
```

### Task 3: Scaffold the React frontend entry point and router

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/public/index.html`
- Create: `frontend/src/index.js`
- Create: `frontend/src/App.js`
- Create: `frontend/src/App.css`
- Test: `frontend/src/App.js`

- [ ] **Step 1: Write the frontend package manifest**

```json
{
  "name": "student-team-members-management-frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "axios": "^1.8.4",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.30.0",
    "react-scripts": "5.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
```

- [ ] **Step 2: Create the CRA HTML shell and React bootstrap**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Student Team Members Management</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
```

```js
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './App.css';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

- [ ] **Step 3: Create the router shell in `frontend/src/App.js`**

```js
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AddMemberPage from './pages/AddMemberPage';
import ViewMembersPage from './pages/ViewMembersPage';
import MemberDetailsPage from './pages/MemberDetailsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/add" element={<AddMemberPage />} />
      <Route path="/view" element={<ViewMembersPage />} />
      <Route path="/members/:id" element={<MemberDetailsPage />} />
    </Routes>
  );
}

export default App;
```

- [ ] **Step 4: Create the shared CSS base**

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: Arial, sans-serif;
  background: #f4f7fb;
  color: #1f2937;
}

a {
  color: inherit;
  text-decoration: none;
}

button,
input,
textarea {
  font: inherit;
}
```

- [ ] **Step 5: Install frontend dependencies and confirm the router compiles**

Run: `npm install`

Expected: `react`, `react-dom`, `react-router-dom`, `axios`, and `react-scripts` install successfully

Run: `npm start`

Expected: CRA dev server opens on `http://localhost:3000` and shows a compile error only for missing page components, not package or router import failures

- [ ] **Step 6: Commit frontend scaffold**

```bash
git add frontend/package.json frontend/public/index.html frontend/src/index.js frontend/src/App.js frontend/src/App.css
git commit -m "feat: scaffold frontend router"
```

### Task 4: Build the four React pages and shared styling

**Files:**
- Create: `frontend/src/pages/HomePage.js`
- Create: `frontend/src/pages/AddMemberPage.js`
- Create: `frontend/src/pages/ViewMembersPage.js`
- Create: `frontend/src/pages/MemberDetailsPage.js`
- Modify: `frontend/src/App.css`
- Test: `frontend/src/pages/AddMemberPage.js`

- [ ] **Step 1: Create `HomePage.js`**

```js
import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <div className="page home-page">
      <div className="home-card">
        <p className="section-label">Manage Team</p>
        <h1>TEAM DEVANSH SINGH • MUKUL PARASHAR • RAHUL ARAKERI</h1>
        <p className="home-subtitle">
          Welcome to the TEAM DEVANSH SINGH • MUKUL PARASHAR • RAHUL ARAKERI Team Management
        </p>
        <div className="home-actions">
          <Link to="/add" className="primary-button">
            Add Member
          </Link>
          <Link to="/view" className="secondary-button">
            View Members
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
```

- [ ] **Step 2: Create `AddMemberPage.js` with form state, validation, file upload, and reset behavior**

```js
import { useState } from 'react';
import axios from 'axios';

const initialState = {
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
  const [formData, setFormData] = useState(initialState);
  const [image, setImage] = useState(null);
  const [selectedFileName, setSelectedFileName] = useState('No file selected');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files && event.target.files[0] ? event.target.files[0] : null;
    setImage(file);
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

    if (image) {
      payload.append('image', image);
    }

    try {
      await axios.post('http://localhost:5000/members', payload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Member added successfully!');
      setFormData(initialState);
      setImage(null);
      setSelectedFileName('No file selected');
      event.target.reset();
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to add member';
      alert(message);
    }
  };

  return (
    <div className="page form-page">
      <div className="form-card">
        <h2>Add Team Member</h2>
        <form onSubmit={handleSubmit} className="member-form">
          <input name="name" type="text" placeholder="Name" value={formData.name} onChange={handleChange} />
          <input
            name="rollNumber"
            type="text"
            placeholder="Roll Number"
            value={formData.rollNumber}
            onChange={handleChange}
          />
          <input name="year" type="text" placeholder="Year" value={formData.year} onChange={handleChange} />
          <input name="degree" type="text" placeholder="Degree" value={formData.degree} onChange={handleChange} />
          <textarea
            name="project"
            placeholder="About Project"
            value={formData.project}
            onChange={handleChange}
            rows="4"
          />
          <input
            name="hobbies"
            type="text"
            placeholder="comma separated"
            value={formData.hobbies}
            onChange={handleChange}
          />
          <input
            name="certificate"
            type="text"
            placeholder="Certificate"
            value={formData.certificate}
            onChange={handleChange}
          />
          <input
            name="internship"
            type="text"
            placeholder="Internship"
            value={formData.internship}
            onChange={handleChange}
          />
          <textarea
            name="aboutYourAim"
            placeholder="About Your Aim"
            value={formData.aboutYourAim}
            onChange={handleChange}
            rows="4"
          />
          <label className="file-input-label" htmlFor="image">
            <span>Browse...</span>
            <span className="file-name">{selectedFileName}</span>
          </label>
          <input id="image" name="image" type="file" accept="image/*" onChange={handleFileChange} />
          <button type="submit" className="submit-button">
            SUBMIT
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddMemberPage;
```

- [ ] **Step 3: Create `ViewMembersPage.js` with fetch-on-mount and responsive cards**

```js
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function ViewMembersPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/members');
        setMembers(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load members');
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  return (
    <div className="page members-page">
      <div className="members-wrapper">
        <h2>MEET OUR AMAZING TEAM</h2>
        {loading && <p className="status-message">Loading members...</p>}
        {error && <p className="status-message error-text">{error}</p>}
        {!loading && !error && (
          <div className="member-grid">
            {members.map((member) => (
              <div className="member-card" key={member._id}>
                {member.image ? (
                  <img
                    src={`http://localhost:5000/uploads/${member.image}`}
                    alt={member.name}
                    className="member-card-image"
                  />
                ) : (
                  <div className="member-card-placeholder">No Image</div>
                )}
                <div className="member-card-body">
                  <h3>{member.name}</h3>
                  <p>{member.rollNumber}</p>
                  <button type="button" className="primary-button" onClick={() => navigate(`/members/${member._id}`)}>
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
```

- [ ] **Step 4: Create `MemberDetailsPage.js` with `useParams`, full fetch, and hobby pills**

```js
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
        const response = await axios.get(`http://localhost:5000/api/members/${id}`);
        setMember(response.data);
      } catch (err) {
        setError(err.response?.status === 404 ? 'Member not found' : 'Failed to load member details');
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [id]);

  return (
    <div className="page details-page">
      <div className="details-card">
        <button type="button" className="back-button" onClick={() => navigate('/view')}>
          Back
        </button>
        {loading && <p className="status-message">Loading member details...</p>}
        {error && <p className="status-message error-text">{error}</p>}
        {!loading && !error && member && (
          <>
            {member.image ? (
              <img
                src={`http://localhost:5000/uploads/${member.image}`}
                alt={member.name}
                className="details-image"
              />
            ) : (
              <div className="details-placeholder">No Image</div>
            )}
            <h2>{member.name}</h2>
            <p className="details-subtitle">
              {member.degree || 'Degree not provided'} - {member.year || 'Year not provided'}
            </p>
            <p>
              <strong>Roll Number:</strong> {member.rollNumber || 'N/A'}
            </p>
            <p>
              <strong>Project:</strong> {member.project || 'N/A'}
            </p>
            <p>
              <strong>Certificate:</strong> {member.certificate || 'N/A'}
            </p>
            <p>
              <strong>Internship:</strong> {member.internship || 'N/A'}
            </p>
            <p>
              <strong>About Your Aim:</strong> {member.aboutYourAim || 'N/A'}
            </p>
            <div className="hobbies-section">
              <strong>Hobbies:</strong>
              <div className="hobby-list">
                {member.hobbies && member.hobbies.length > 0 ? (
                  member.hobbies.map((hobby) => (
                    <span className="hobby-pill" key={hobby}>
                      {hobby}
                    </span>
                  ))
                ) : (
                  <span className="no-hobbies">No hobbies listed</span>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default MemberDetailsPage;
```

- [ ] **Step 5: Expand `frontend/src/App.css` with all shared page styles**

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --bg-dark: #1a1a2e;
  --bg-light: #f4f7fb;
  --card-bg: #ffffff;
  --primary: #0f3460;
  --primary-hover: #16213e;
  --accent: #e94560;
  --accent-hover: #c9354f;
  --text-dark: #1f2937;
  --text-light: #ffffff;
  --border: #d6dbe5;
  --shadow: 0 16px 40px rgba(15, 52, 96, 0.12);
}

body {
  font-family: Arial, sans-serif;
  background: var(--bg-light);
  color: var(--text-dark);
}

a {
  color: inherit;
  text-decoration: none;
}

button,
input,
textarea {
  font: inherit;
}

button {
  border: none;
  cursor: pointer;
}

input,
textarea {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 16px;
  background: #fff;
}

textarea {
  resize: vertical;
  min-height: 120px;
}

.page {
  min-height: 100vh;
  padding: 32px 20px;
}

.home-page {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e, #16213e 60%, #0f3460);
  color: var(--text-light);
}

.home-card,
.form-card,
.details-card {
  width: 100%;
  max-width: 900px;
  border-radius: 24px;
  box-shadow: var(--shadow);
}

.home-card {
  text-align: center;
  padding: 56px 40px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(4px);
}

.section-label {
  font-size: 0.95rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #dbeafe;
  margin-bottom: 18px;
}

.home-card h1 {
  font-size: clamp(2.3rem, 5vw, 4rem);
  line-height: 1.15;
  margin-bottom: 18px;
}

.home-subtitle {
  max-width: 700px;
  margin: 0 auto 32px;
  font-size: 1.1rem;
  color: #e5e7eb;
}

.home-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.primary-button,
.secondary-button,
.submit-button,
.back-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 24px;
  border-radius: 999px;
  font-weight: 700;
  transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.primary-button,
.submit-button {
  background: var(--accent);
  color: var(--text-light);
}

.secondary-button,
.back-button {
  background: var(--text-light);
  color: var(--primary);
}

.primary-button:hover,
.submit-button:hover {
  background: var(--accent-hover);
  transform: translateY(-2px);
}

.secondary-button:hover,
.back-button:hover {
  background: #e2e8f0;
  transform: translateY(-2px);
}

.form-page,
.members-page,
.details-page {
  display: flex;
  justify-content: center;
}

.form-card,
.details-card,
.members-wrapper {
  width: 100%;
  max-width: 1100px;
}

.form-card,
.details-card {
  background: var(--card-bg);
  padding: 32px;
}

.form-card {
  max-width: 560px;
}

.form-card h2,
.members-wrapper h2,
.details-card h2 {
  text-align: center;
  margin-bottom: 24px;
}

.member-form {
  display: grid;
  gap: 16px;
}

.file-input-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  border: 1px dashed var(--border);
  border-radius: 12px;
  background: #f8fafc;
}

.file-name {
  color: #6b7280;
  font-size: 0.95rem;
}

input[type='file'] {
  display: none;
}

.submit-button {
  width: 100%;
}

.members-wrapper h2 {
  margin-bottom: 28px;
  letter-spacing: 0.08em;
}

.member-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.member-card {
  overflow: hidden;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow);
}

.member-card-image,
.member-card-placeholder {
  width: 100%;
  height: 260px;
}

.member-card-image {
  object-fit: cover;
  display: block;
}

.member-card-placeholder,
.details-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  color: var(--primary);
  font-weight: 700;
}

.member-card-body {
  padding: 20px;
  text-align: center;
}

.member-card-body h3 {
  margin-bottom: 8px;
}

.member-card-body p {
  margin-bottom: 18px;
  color: #6b7280;
}

.status-message {
  text-align: center;
  margin: 24px 0;
}

.error-text {
  color: #b91c1c;
}

.details-card {
  max-width: 760px;
}

.back-button {
  margin-bottom: 20px;
}

.details-image,
.details-placeholder {
  width: 240px;
  height: 240px;
  margin: 0 auto 24px;
  border-radius: 24px;
  object-fit: cover;
  display: block;
}

.details-subtitle {
  text-align: center;
  margin-bottom: 20px;
  color: #4b5563;
  font-weight: 600;
}

.details-card p {
  margin-bottom: 14px;
  line-height: 1.6;
}

.hobbies-section {
  margin-top: 12px;
}

.hobby-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.hobby-pill {
  padding: 8px 14px;
  border-radius: 999px;
  background: #dbeafe;
  color: var(--primary);
  font-weight: 600;
}

.no-hobbies {
  color: #6b7280;
}

@media (max-width: 900px) {
  .member-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .page {
    padding: 24px 16px;
  }

  .home-card,
  .form-card,
  .details-card {
    padding: 24px;
  }

  .member-grid {
    grid-template-columns: 1fr;
  }

  .home-actions {
    flex-direction: column;
  }
}
```

- [ ] **Step 6: Start the frontend and verify all routes compile**

Run: `npm start`

Expected: app compiles successfully, loads `/`, and navigation to `/add`, `/view`, and `/members/test-id` shows the corresponding page shells without router crashes

- [ ] **Step 7: Commit the frontend pages**

```bash
git add frontend/src/pages/HomePage.js frontend/src/pages/AddMemberPage.js frontend/src/pages/ViewMembersPage.js frontend/src/pages/MemberDetailsPage.js frontend/src/App.css
git commit -m "feat: build team management pages"
```

### Task 5: Add root project hygiene and documentation

**Files:**
- Create: `.gitignore`
- Create: `README.md`
- Test: `README.md`

- [ ] **Step 1: Write `.gitignore` exactly as required**

```gitignore
node_modules/
.env
uploads/
*.log
```

- [ ] **Step 2: Write `README.md` with project description, stack, setup, endpoints, and notes**

```md
# Student Team Members Management Application

Student Team Members Management Application for SRM CLAT-2 assessment.

## Tech Stack

- Frontend: React.js, React Router DOM, Axios
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- File Uploads: Multer
- Styling: Plain CSS

## Installation

1. Clone the repository.
2. Start the backend:
   - `cd backend`
   - `npm install`
   - `node server.js`
3. Start the frontend in a new terminal:
   - `cd frontend`
   - `npm install`
   - `npm start`
4. Open MongoDB Compass and connect to `mongodb://localhost:27017/teamdb`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /members | Add new member (multipart/form-data) |
| GET | /api/members | Get all members |
| GET | /api/members/:id | Get member by ID |

## Testing GET APIs in the Browser

- Open `http://localhost:5000/api/members` in a browser to view all members as JSON.
- Open `http://localhost:5000/api/members/<member-id>` in a browser to view a single member as JSON.

## Notes

- The `uploads/` folder is auto-created by Multer if it does not already exist.
```

- [ ] **Step 3: Verify the root ignore rules and README content**

Run: `sed -n '1,200p' .gitignore && printf '\n---\n' && sed -n '1,240p' README.md`

Expected: `.gitignore` contains the four required ignore patterns and `README.md` contains setup steps, API table, browser GET testing, and upload note

- [ ] **Step 4: Commit project docs**

```bash
git add .gitignore README.md
git commit -m "docs: add setup and project notes"
```

### Task 6: Install dependencies, run end-to-end checks, and verify requirements

**Files:**
- Modify: `backend/package-lock.json`
- Modify: `frontend/package-lock.json`
- Test: `backend/server.js`
- Test: `frontend/src/App.js`

- [ ] **Step 1: Install backend dependencies from the final manifest**

Run: `npm install`

Expected: `backend/package-lock.json` is created and no dependency resolution errors occur

- [ ] **Step 2: Install frontend dependencies from the final manifest**

Run: `npm install`

Expected: `frontend/package-lock.json` is created and no dependency resolution errors occur

- [ ] **Step 3: Start the backend and verify static uploads and API mount paths**

Run: `node server.js`

Expected: backend listens on port `5000`; `GET /api/members` and `GET /members` both respond once MongoDB is available

- [ ] **Step 4: Start the frontend and verify the UI flow manually**

Run: `npm start`

Expected: homepage renders, add-member form submits to `http://localhost:5000/members`, view page fetches `http://localhost:5000/api/members`, and details page fetches `http://localhost:5000/api/members/:id`

- [ ] **Step 5: Verify the critical requirements manually**

Run: `printf '%s\n' "Check homepage routes" "Check add-member alerts" "Check hobbies array storage" "Check image URL format" "Check /members and /api/members routes"`

Expected:
- homepage routes navigate without reloads
- required field validation uses alerts
- hobbies save as an array in MongoDB
- frontend image URLs use `http://localhost:5000/uploads/${member.image}`
- both `/members` and `/api/members` route families work

- [ ] **Step 6: Commit final lockfiles and verification-ready app**

```bash
git add backend/package-lock.json frontend/package-lock.json
git commit -m "chore: install app dependencies"
```

## Self-Review

- Spec coverage check:
  - Backend server requirements covered in Tasks 1, 2, and 6.
  - Member model and Multer upload behavior covered in Task 2.
  - React router and all four pages covered in Tasks 3 and 4.
  - Shared CSS requirements covered in Task 4.
  - `.gitignore` and `README.md` requirements covered in Task 5.
  - Dependency installation and final verification covered in Task 6.
- Placeholder scan:
  - No `TODO`, `TBD`, or deferred implementation language remains.
- Type consistency:
  - Shared property names stay aligned with the spec: `rollNumber`, `project`, `aboutYourAim`, `image`, and `hobbies`.
