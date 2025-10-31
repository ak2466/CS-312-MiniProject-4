import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';

function EditPost({ currentUser}) {
    const { postId } = useParams();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    console.log("POST ID: ", postId);

    useEffect(() => {
        async function fetchPost() {
            const response = (await fetch(`/api/blogs/${postId}`));
            const data = await response.json();

            console.log("RESPONSE DATA: ", response);

            setTitle(data.title);
            setContent(data.content);
        }
        fetchPost();
    })

    return (
        <div>
            <p>TITLE: {title}</p>
            <p>CONTENT: {content}</p>
        </div>
    )
}

export default EditPost;