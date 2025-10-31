import { Link, useNavigate } from 'react-router-dom';

/**
 * Global navigation component.
 * @param {string} title - The title of the blog.
 * @param {object | null} currentUser - The currently logged-in user object.
 * @param {function} setCurrentUser - Function to update the global user state.
 */
function Header({ title, currentUser, setCurrentUser }) {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            // 1. Call the Express backend logout route
            const response = await fetch('/api/logout', {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const responseData = await response.json();
            console.log(`LOGOUT RESPONSE: ${responseData}`)

            if (response.ok) {
                // 2. Clear the local React user state
                setCurrentUser(null);
                // 3. Navigate back to the homepage
                navigate('/');
            } else {
                alert('Logout failed on the server.');
            }
        } catch (error) {
            console.error('Logout network error:', error);
            alert('A network error occurred during logout.');
        }
    };

    return (
        <header style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            padding: '10px 20px', 
            borderBottom: '1px solid #ccc' 
        }}>
            {/* Blog Title and Home Link */}
            <h1>
                <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
                    {title}
                </Link>
            </h1>

            <nav style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                {currentUser ? (
                    // --- User is Logged In ---
                    <>
                        {/* Link to create a new post */}
                        <Link to="/create">Write Post</Link>
                        <span style={{ fontWeight: 'bold' }}>
                            Hello, {currentUser.name}!
                        </span>
                        <button onClick={handleLogout} style={{ padding: '8px 12px', cursor: 'pointer' }}>
                            Log Out
                        </button>
                    </>
                ) : (
                    // --- User is Logged Out ---
                    <>
                        <Link to="/signin">Sign In</Link>
                        <Link to="/signup">Sign Up</Link>
                    </>
                )}
            </nav>
        </header>
    );
}

export default Header;