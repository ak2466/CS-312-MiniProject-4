import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import PostList from './components/PostList';
import CreatePost from './components/CreatePost';
import SignIn from './components/SignIn';
import SignUp from './components/SignUp';
import Header from './components/Header';
import EditPost from './components/EditPost';
import './index.css';

function App() {
  // State to hold the current user
  const [currentUser, setCurrentUser] = useState(null);


  return (
    <Router>
      <Header 
      currentUser={currentUser} 
      setCurrentUser={setCurrentUser}
      title={"Blog Website"} />
      <div className="container">
        <Routes>
          {/* Home Route: Displays all posts */}
          <Route path="/" element={<PostList currentUser={currentUser} />} /> 
          
          {/* New Post Route: Only accessible if logged in */}
          <Route path="/create" element={<CreatePost currentUser={currentUser} />} />
          
          {/* Auth Routes */}
          <Route path="/signin" element={<SignIn setCurrentUser={setCurrentUser} />} />
          <Route path="/signup" element={<SignUp setCurrentUser={setCurrentUser} />} />

          {/* Add Edit/Delete routes later! */}
          <Route path="/edit/:postId" element={<EditPost currentUser={currentUser}/>} />

        </Routes>
      </div>
    </Router>
  );
}

export default App;