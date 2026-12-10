import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Feed from './pages/Feed';
import PostDetail from './pages/PostDetail';
import CreatePost from './pages/CreatePost';
import Communities from './pages/Communities';
import Community from './pages/Community';
import NotFound from './pages/NotFound';
import EditCommunity from './pages/EditCommunity';

//redirects to login if there is no logged-in user
function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/posts/:id" element={<PostDetail />} />
          <Route path="/create" element={<Protected><CreatePost /></Protected>} />
          <Route path="/communities" element={<Protected><Communities /></Protected>} />
          <Route path="/community/:name" element={<Protected><Community /></Protected>} />
          <Route path="/community/:name/edit" element={<Protected><EditCommunity /></Protected>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
