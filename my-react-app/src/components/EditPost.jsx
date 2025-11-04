import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';

function EditPost({ currentUser }) {
    const { postId } = useParams();
    const [username, setUsername] = useState('');
    const [author, setAuthor] = useState('');
    const [formData, setFormData] = useState({ title: '', content: '' });
    const navigate = useNavigate();

    if ( !currentUser) {
        return (
            <div>
                <h1>Edit Post</h1>
                <p>You must be logged in to edit a post.
                    Please log in or create an account.</p>
            </div>
        )
    }

    useEffect(() => {
        async function fetchPost() {
            const response = (await fetch(`/api/blogs/${postId}`));
            const data = await response.json();

            console.log("RESPONSE DATA: ", data);

            setUsername(data.username);
            setAuthor(data.author);
            setFormData({
                title: data.title,
                content: data.content
            });
        }

        console.log("TEST");
        fetchPost();
    }, [postId]);

    const handleSubmit = async(e) => {
        e.preventDefault();

        console.log("SUBMIT REQUESTED, FORM DATA: ", formData);

        try {
            const response = await fetch(`/api/blogs/${postId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            })

            if (response.ok) {
                // Successfully updated on the server
                console.log('Post updated successfully!');
                // Navigate the user away from the edit form after success
                navigate(`/`); // Or navigate('/')

            } else {
                const errorText = await response.json();
                console.error('Update failed:', response.status, errorText);
                // Optionally show an alert to the user
                alert(`Update failed: ${response.statusText}, ${errorText.message}`);
            }

        } catch(err) {
            console.error('Network Error during submission:', err);
            alert('A network error occurred. Please check your connection.');
        }
    }

    const handleChange = (e) => {
    const { name, value } = e.target;
    
    // setFormData is called here
    setFormData(prevFormData => ({
        ...prevFormData, // 👈 Ensures other fields (like content) aren't lost
        [name]: value,   // 👈 Updates the specific field (like title)
    }));
};

    return (
        <div className='editor-container'>
            <p>Author: {author}</p>
            <p>Username: {username}</p>

            <form onSubmit={handleSubmit}>
            <div className='fields-container'>
                <label htmlFor='Title'>Title</label>
                <br></br>
                <input 
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                />
                <br></br>
                <input 
                    id="content"
                    name="content"
                    type="text"
                    value={formData.content}
                    onChange={handleChange}
                />
            </div>
            <button type="submit">Submit</button>
            </form>
        </div>
    )
}

export default EditPost;