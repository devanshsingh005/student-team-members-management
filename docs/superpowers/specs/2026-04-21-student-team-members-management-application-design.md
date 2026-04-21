# Student Team Members Management Application Design

Date: 2026-04-21

## Overview

Build a full-stack MERN application for the SRM CLAT-2 assessment that lets users add student team members with profile images, browse members in card format, and view full member details. The app will use a React frontend with four routed pages and a Node/Express/MongoDB backend with Multer-based image uploads saved to `backend/uploads/`.

## Goals

- Deliver all four required pages with React Router navigation and no page reloads.
- Support adding members with multipart form submission including an image file.
- Persist member records in MongoDB at `mongodb://localhost:27017/teamdb`.
- Serve uploaded images from the backend and render them correctly in the frontend.
- Keep styling consistent across the full app using a shared `App.css`.

## Architecture

### Frontend

- Use Create React App structure under `frontend/`.
- Use `react-router-dom` in `src/App.js` to define these routes:
  - `/` -> `HomePage`
  - `/add` -> `AddMemberPage`
  - `/view` -> `ViewMembersPage`
  - `/members/:id` -> `MemberDetailsPage`
- Use Axios for all HTTP requests to the backend.
- Keep shared styling in `frontend/src/App.css`, with page-specific sections in the same file to match the requested structure.

### Backend

- Use Express in `backend/server.js`.
- Enable CORS for `http://localhost:3000`.
- Parse JSON and URL-encoded bodies.
- Serve uploaded files with `app.use('/uploads', express.static('uploads'))`.
- Connect to MongoDB using Mongoose at `mongodb://localhost:27017/teamdb`.
- Mount the same router on both `/api` and `/members` so these all work:
  - `POST /members`
  - `GET /members`
  - `GET /members/:id`
  - `GET /api/members`
  - `GET /api/members/:id`
- Listen on port `5000` and log successful database connection and server startup.

## Data Model

`models/Member.js` will define a Mongoose schema with:

- `name`: required string
- `rollNumber`: required string
- `year`: string
- `degree`: string
- `project`: string
- `hobbies`: array of strings
- `certificate`: string
- `internship`: string
- `aboutYourAim`: string
- `image`: string storing filename only

## API Design

### POST `/members`

- Accept `multipart/form-data`.
- Use Multer with `diskStorage`.
- Ensure `backend/uploads/` exists before saving files.
- Prefix uploaded filenames with a timestamp and keep only the filename in MongoDB.
- Split the incoming hobbies string by comma, trim values, and store as an array.
- Return `201` with the saved member document.

### GET `/members`

- Return an array of members.
- Each response object should include `_id`, `name`, `rollNumber`, `degree`, and `image`.
- The frontend will treat `degree` as the role when presenting member summaries, matching the requirement note.

### GET `/members/:id`

- Return the full member document for the supplied `_id`.
- Return `404` if the member does not exist.

## Frontend Behavior

### Home Page

- Center content vertically and horizontally on a dark bold background.
- Display the exact header:
  - `TEAM DEVANSH SINGH • MUKUL PARASHAR • RAHUL ARAKERI`
- Display the subtitle:
  - `Welcome to the TEAM DEVANSH SINGH • MUKUL PARASHAR • RAHUL ARAKERI Team Management`
- Show a `Manage Team` section label and two large buttons linking to `/add` and `/view`.

### Add Member Page

- Render a centered form with all required text inputs, textareas, and image upload.
- Validate `name` and `rollNumber` on submit and use `alert()` if either is empty.
- Submit a `FormData` payload to `http://localhost:5000/members`.
- On success, show `alert('Member added successfully!')` and reset the form.
- On failure, show an alert with a readable error message.
- Display the selected image filename next to the file input label.

### View Members Page

- Fetch `http://localhost:5000/api/members` on mount.
- Render a responsive grid targeting three columns on desktop.
- Each card will show:
  - member image or a placeholder block
  - member name
  - roll number
  - `VIEW DETAILS` button navigating to `/members/:id`

### Member Details Page

- Fetch `http://localhost:5000/api/members/:id` on mount using `useParams`.
- Render a centered details layout with large profile image, summary fields, labeled detail rows, hobbies as pills, and a back button to `/view`.
- Show simple loading, error, and not-found states.

## Styling Direction

- Use one consistent palette across all pages.
- Home page will use a dark hero background and bright action buttons.
- Form and content pages will use clean card surfaces, visible shadows, rounded corners, and clear hover states.
- Cards and detail layouts will stay responsive for mobile and desktop.
- Placeholder image blocks will be styled so missing images still look intentional.

## Error Handling

- Backend routes will return `500` with JSON error messages on unexpected failures.
- Missing member lookups return `404`.
- Frontend add form uses alerts for validation and request errors.
- Fetching pages use inline text states for loading or missing data.

## Testing Strategy

- Manual verification of:
  - adding a member with and without an image
  - hobbies splitting into pill tags
  - list page rendering uploaded images from `/uploads`
  - detail page fetching a single record by id
  - navigation across all four routes without page reload
- Browser testing for `GET /api/members` and `GET /api/members/:id`.

## Deliverables

- Complete folder structure exactly matching the requested layout.
- Production-ready code in all required files with no placeholders or TODOs.
- `.gitignore` matching the requested entries.
- `README.md` including description, stack, setup steps, API table, browser API testing guidance, and Multer upload note.
