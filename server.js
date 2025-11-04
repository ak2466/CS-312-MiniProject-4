import express from "express";
import pg from "pg";
import cors from "cors";
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

// Add middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());
// app.use(express.static(path.join(__dirname, "my-react-app/dist")));

// Create database connection
const db = new pg.Pool({
    user: "postgres",
    host: "localhost",
    database: "blogdb",
    password: "postgresPassword",
    port: 5432
});

async function getBlogPosts(){

    try {

        const res = await db.query(`SELECT blog_id, title, body, creator_user_id, users.name 
            FROM blogs
            INNER JOIN users ON blogs.creator_user_id = users.user_id`);

            // Handle logic for creating posts here
            return res.rows.map(row => {
                return new Post(
                    row.blog_id, row.title, row.body, row.creator_user_id, row.name
                )
            })

        }

    catch(err) {
        console.error("Error executing blog posts query", err.stack);
        throw new Error("Could not retrieve posts");
    }
}

async function getBlogPost(postId) {
    try {

        const res = await db.query(`SELECT blog_id, title, body, creator_user_id, users.name 
        FROM blogs
        INNER JOIN users ON blogs.creator_user_id = users.user_id
        WHERE blog_id = $1`, [postId]);

        // Handle logic for creating posts here
        const row = res.rows[0];

        console.log("ROW: ", row);

        return new Post(
                row.blog_id, row.title, row.body, row.creator_user_id, row.name
        );

    } catch (err) {
        console.error("Error executing blog post query", err.stack);
        throw new Error("Could not retrieve post");
    }
}

// Define blog
const blog = {
    title: "My Blog.",
    posts: []
};

let currentUser = null;

class User {
    constructor(username, name) {
        this.username = username;
        this.name = name;
    }
}

class Post {
    constructor(id, title, content, username, author) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.username = username;
        this.author = author;
    }
}

// Define logout route
app.post("/api/logout", (req, res) => {

    console.log("LOGOUT CALLED");

    // Set currentUser to null
    currentUser = null;

    // Redirect to homepage
    res.json({
        success: true,
        message: "Successfully logged out"
    });
})

// Define get route
app.get('/api/blogs', async (req, res) => {

    try {

        // Attempt to get blog posts
        const posts = await getBlogPosts();

        // Assign to blog object
        blog.posts = posts;

        // Send to the front
        res.json(posts);
    }
    catch (err) {
        res.status(500).json({success: false, message: "Error loading blog posts"});
    }
});

// Define get route for specific post
app.get('/api/blogs/:id', async (req, res) => {

    // get specific post id
    const postId = parseInt(req.params.id);

    console.log("POST ID: ", postId);
    
    try {

        // Attempt to get blog post
        const post = await getBlogPost(postId);

        // Send to frontend
        res.json(post);

    } catch (err) {
        res.status(500).json({success: false, message: "Error retrieving blog post"});
    }
})

// Define post route (post creation)
app.post("/api/blogs", async (req, res) => {

    const {title, content, creator_user_id} = req.body;

    console.log("POST REQUEST MADE: ", req.body);
    console.log("CURRENT USER: ", currentUser);

    if (!creator_user_id) { 
        return res.status(401).json({ 
            success: false, 
            message: 'User ID missing. Please sign in.' 
        });
    }

    try {
        // Attempt the query
        const insertQuery = `INSERT INTO blogs (creator_user_id, title, body)
            VALUES ($1, $2, $3) RETURNING *`;

        const result = await db.query(insertQuery, [currentUser.username, req.body.title, req.body.content]);

        // THEN redirect
        res.status(201).json( {success: true, post: result.rows[0]});

    }
    catch (err) {

        console.error("Error occured while submitting post", err);
        res.status(500).json({success: false, message: 'Error saving post.'});
    }
    finally {
    }
});

// Define create account post route
app.post("/api/signup", async (req, res) => {

    try {

        // attempt insert query
        const insertQuery = `INSERT INTO users (user_id, name, password) 
        VALUES ($1, $2, $3) RETURNING user_id, name`;

        const result = await db.query(insertQuery, [req.body.username, req.body.name, req.body.password]);
        const newUser = result.rows[0];

        console.log(req.body)

        currentUser = new User(newUser.user_id, newUser.name);

        console.log("NEW USER: ")

        res.json({
            success: true,
            user: currentUser
        })
    }
    catch (err) {

        if (err.code === '23505') {
            return res.status(409).json({ success: false, message: 'Username taken'})
        }

        console.error("Error occurred while creating user: ", err);
        res.status(500).json({success: false, message: "Error creating account"});

    }
})

// Define sign in post route
app.post("/api/signin", async (req, res) => {

    const username = req.body.username;
    const password = req.body.password;
    
    try {

        // Verify username exists in users table
        const result = await db.query(`SELECT * FROM users WHERE user_id = $1`, [username]);

        // If result rows > 0
        if (result.rows.length > 0) {

            // Verify password is the same
            if(result.rows[0].password === password) {

                // Get name and username from database
                const user_db_return = await db.query(`SELECT user_id, name FROM users WHERE user_id = $1`, [username]);
                const user_result = user_db_return.rows[0];

                currentUser = new User(user_result.user_id, user_result.name);

                return res.json({
                    success: true,
                    user: currentUser
                });
            }

            // Otherwise, throw error
            else {
                res.status(401).json({success: false, message: 'Incorrect password.'});
            }
        }
        
        // Otherwise
        else {

            //Username must not exist in server
            res.status(401).json({success: false, message: 'Username does not exist in database. Please create an account.'});
        }

    } catch (err) {
        console.error("Error occurred while signing in", err)
        res.status(500).json({success: false, message: 'Error signing in'});
    }
})

function checkLoggedInUser(username) {

    if(!currentUser) {
        return false;
    }

    return (currentUser.username === username);
}

async function getUsernameFromPostID(postID) {

    const result = await db.query(`SELECT creator_user_id FROM blogs WHERE blog_id = $1`, [postID]);
    const username = result.rows[0].creator_user_id;

    return username;
}

// Define delete route
app.delete("/api/blogs/:id", async (req, res) => {

    const postID = parseInt(req.params.id);
    const post_username = await getUsernameFromPostID(postID);

    // check if user is correct user
    const authenticatedUser = checkLoggedInUser(post_username);

    if (!authenticatedUser) {
        res.status(401).json({
            success: false,
            message: 'Can only delete your own posts. Please log in as the user of the post you want to delete.'
        });
        console.log("Error: user cannot remove post");
        return;
    }
    try {

        await db.query(`DELETE FROM blogs
            WHERE blog_id = $1`, [postID]);

        res.sendStatus(200);
    }
    catch (error) {
        console.error("Error occured while deleting post", error);
        res.status(500).json({success: false, message: 'Error deleting post.'});
    }
})

// Define edit route
app.patch("/api/blogs/:id", async (req, res) => {

    // Get Post ID
    const postID = parseInt(req.params.id);
    const post_username = await getUsernameFromPostID(postID);

    // check if user is correct user
    const authenticatedUser = checkLoggedInUser(post_username);

    console.log("Post username: ", post_username);

    if (!authenticatedUser) {
        res.status(401).json({
            success: false,
            message: 'Can only edit your own posts. Please log in as the user of the post you want to edit.'});
        console.log("Error: user cannot edit post");
        return;
    }

    // Send database query
    try {

        await db.query(`UPDATE blogs
            SET title = $1, body = $2
            WHERE blog_id = $3`, [req.body.title, req.body.content, postID]);

        // Send okay status
        res.sendStatus(200);

        console.log("STATUS 200 SENT");
    }
    catch (err) {
        console.error("Error occured while deleting post", err);
        res.status(500).json({success: false, message: 'Error deleting post.'});
    }
})

app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});