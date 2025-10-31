import { useNavigate } from "react-router-dom";

function PostItem({ post, currentUser, onDelete }) {
    const navigate = useNavigate();

    const isAuthor = currentUser && currentUser.username === post.username;

    const handleEditClick = () => {
        // Navigate to the dynamic edit route using the post's ID
        navigate(`/edit/${post.id}`);
    };

    return (
        <div class="post-container">
            <h2>{post.title}</h2>
            <p>{post.author} ({post.username})</p>
            <p>{post.content}</p>
            {isAuthor &&
            <div>
                <button onClick={handleEditClick}>Edit</button>
                <button onClick={() => onDelete(post.id)}>Delete</button>
            </div>
            }
        </div>
    )
}
export default PostItem;