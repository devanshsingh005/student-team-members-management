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
