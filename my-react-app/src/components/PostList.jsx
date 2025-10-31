import { useState, useEffect } from 'react';

import PostItem from './PostItem';

function PostList({ currentUser }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect Hook: Used for fetching data (a "side effect")
  useEffect(() => {
    async function fetchPosts() {
      try {
        // Use the route you defined in your Express backend
        const response = await fetch('/api/blogs'); 
        if (!response.ok) {
          throw new Error('Failed to fetch posts');
        }
        const data = await response.json();
        setPosts(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }
    fetchPosts();
  }, []); // The empty array [] means this runs only once after the initial render

  if (loading) return <h2>Loading posts...</h2>;
  if (error) return <h2>Error: {error}</h2>;

  // Function to handle deletion (you'll pass this down to a smaller Post component)
  const handleDelete = async (postId) => {
    // Basic check before sending the request
    if (!currentUser) {
        alert("You must be logged in to delete posts.");
        return;
    }
    
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        const response = await fetch(`/api/blogs/${postId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          // Update the state to remove the deleted post and re-render the list
          setPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
        } else if (response.status === 401) {
             alert("Unauthorized: You can only delete your own posts.");
        } else {
             alert("Failed to delete the post.");
        }
      } catch (err) {
        console.error("Delete error:", err);
      }
    }
  };

  const handleEdit = async(postID) => {
        if (!currentUser) {
        alert("You must be logged in to edit posts.");
        return;
        }

        try {
            const response = await fetch(`api/blogs/${postID}`, {
                method: 'PATCH',
                body: JSON.stringify({

                })
            })
        } catch(err) {
            console.error("Edit error:", err);
        }
  }

  return (
    <section>
      {posts.length === 0 ? (
        <p>No posts found. Be the first to create one!</p>
      ) : (
        posts.map((post) => (
            <PostItem 
                key={post.id} 
                post={post} 
                currentUser={currentUser}
                onDelete={handleDelete} // Passing the handler down
            />
        ))
      )}
    </section>
  );
}

export default PostList;