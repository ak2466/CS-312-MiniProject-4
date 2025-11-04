import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

/**
 * Handles user sign-in functionality.
 * @param {function} setCurrentUser - Function to update the global user state in App.jsx.
 */
function SignUp({ setCurrentUser }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null); // Clear previous errors
    
    // Simple client-side validation check
    if (!username || !password || !name) {
        setError("Please enter username, name, and password.");
        return;
    }

    try {
      // 1. Send authentication data to the Express backend via the Vite proxy
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // Send the username and password to your Express server
        body: JSON.stringify({ username, name, password }),
      });

      console.log("REQUEST SENT")

      const data = await response.json();

      if (response.ok && data.success) {
        // 2. Success: Update the global state in App.jsx and clear inputs
        setCurrentUser(data.user);
        setUsername('');
        setName('');
        setPassword('');
        
        // 3. Redirect the user to the homepage
        navigate('/'); 

      } else {
        // 4. Failure: Display the specific error message sent from the backend
        // (e.g., 'Incorrect password.' or 'Username does not exist...')
        setError(data.message || 'An unknown sign-up error occurred.');
      }
    } catch (err) {
      console.error('Sign-up network error:', err);
      setError('Could not connect to the server. Please check your network or server status.');
    }
  };

  return (
    <section className="editor-container">
      <h1>🔐 Sign Up</h1>
      <form onSubmit={handleSubmit} className="auth-form">
      <div className='fields-container'>
        <div>
          <label htmlFor="username">Username:</label>
          <br></br>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="name">Name:</label>
          <br></br>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password">Password:</label>
          <br></br>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
      </div>
        
        {/* Display Error Message */}
        {error && <p className="error-message" style={{color: 'red', margin: '10px 0'}}>{error}</p>}
        
        <button type="submit">Sign Up</button>
      </form>
      
      <p style={{marginTop: '20px'}}>
        Already have an account? <Link to="/signin">Sign in here!</Link>
      </p>
    </section>
  );
}

export default SignUp;