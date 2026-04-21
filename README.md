# Student Team Members Management Application

Student Team Members Management Application for SRM CLAT-2 assessment.

## Tech Stack

- Frontend: React.js, React Router DOM, Axios
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose ODM
- File Uploads: Multer
- Styling: Plain CSS

## Installation

1. Clone repo
2. `cd backend && npm install && node server.js`
3. `cd frontend && npm install && npm start`
4. Open MongoDB Compass, connect to `mongodb://localhost:27017/teamdb`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | /members | Add new member (multipart/form-data) |
| GET    | /api/members | Get all members |
| GET    | /api/members/:id | Get member by ID |

## How to Test APIs in Browser

- Open `http://localhost:5000/api/members` in the browser to view all members as JSON.
- Open `http://localhost:5000/api/members/<member-id>` in the browser to view one member as JSON.

## Notes

- `uploads/` folder is auto-created by Multer.
