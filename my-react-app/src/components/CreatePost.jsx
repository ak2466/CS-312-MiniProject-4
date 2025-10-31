import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function CreatePost({ currentUser }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  if (!currentUser) {
      return (
          <section>
              <h1>Create a New Post</h1>
              <p>You must be **signed in** to create a post. Please sign in or sign up!</p>
          </section>
      );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Submitting...');
    
    try {
      const response = await fetch('/api/blogs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title,
          content: content,
          // Use the creator_user_id from the *frontend* currentUser state
          creator_user_id: currentUser.username, 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Post successfully created!');
        // Clear the form and redirect to the home page
        setTitle('');
        setContent('');
        setTimeout(() => navigate('/'), 1500); 
      } else {
        // Display error message from the backend (e.g., "User ID missing. Please sign in.")
        setMessage(`Error: ${data.message || 'Failed to create post.'}`);
      }
    } catch (err) {
      setMessage('Network error or server connection failed.');
    }
  };

  return (
    <section className='editor-container'>
      <h1>📝 Create a New Post</h1>
      <form onSubmit={handleSubmit}>
      <div className='fields-container'>
        <div>
          <label htmlFor="title">Title:</label>
          <br></br>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="content">Content:</label>
          <br></br>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>
      </div>
        <button type="submit">Publish Post</button>
        {message && <p className={message.startsWith('Error') ? 'error' : 'success'}>{message}</p>}
      </form>
    </section>
  );
}

export default CreatePost;