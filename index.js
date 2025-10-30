import express from "express";
import path from "path";
import pg from "pg";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

// Define view engine and views dir
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Add middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static('static'))
app.use(express.json());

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
        console.error("Error executing blog posts queery", err.stack);
        throw new Error("Could not retrieve posts");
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

// Define get route
app.get('/', async (req, res) => {

    try {

        // Attempt to get blog posts
        const posts = await getBlogPosts();

        // Assign to blog object
        blog.posts = posts;

        // Send to the front
        res.render('index.ejs', { blog: blog, user: currentUser});
    }
    catch (err) {
        res.status(500).send("Error loading blog posts");
    }
});

// Define post route (post creation)
app.post("/submit-post", async (req, res) => {

    if (currentUser) {
        try {
            // Attempt the query
            const insertQuery = `INSERT INTO blogs (creator_user_id, title, body)
                VALUES ($1, $2, $3) RETURNING *`;

            await db.query(insertQuery, [currentUser.username, req.body.title, req.body.content]);

            // THEN redirect
            res.redirect('/');

        }
        catch (err) {

            console.error("Error occured while submitting post", err);
            res.status(500).send('Error saving post.');
        }
        finally {
        }
    } else {
        res.status(401).send('Not signed in. Please make an account or sign in before making a post.')
    }
});

// Define create account post route
app.post("/create-account", async (req, res) => {

    try {

        // attempt insert query
        const insertQuery = `INSERT INTO users (user_id, name, password) 
        VALUES ($1, $2, $3)`;

        await db.query(insertQuery, [req.body.username, req.body.name, req.body.password]);

        currentUser = new User(req.body.username, req.body.name);

        res.redirect('/');
    }
    catch (err) {

        console.error("Error occurred while creating account", err);
        res.status(500).send('Error creating account');

    }
})

// Define sign in post route
app.post('/sign-in', async (req, res) => {

    const username = req.body.username;
    const password = req.body.password;
    
    try {

        // Verify username exists in users table
        const result = await db.query(`SELECT * FROM users WHERE user_id = $1`, [username]);

        console.log("Username check result: ", result.rows);
        console.log("Passed in password: ", password)

        // If result rows > 0
        if (result.rows.length > 0) {

            // Verify password is the same
            if(result.rows[0].password === password) {

                console.log("Passwords same")

                // Get name and username from database
                const user_db_return = await db.query(`SELECT user_id, name FROM users WHERE user_id = $1`, [username]);
                const user_result = user_db_return.rows[0];

                currentUser = new User(user_result.user_id, user_result.name);

                console.log("User object: ", currentUser);

                return res.redirect('/');
            }

            // Otherwise, throw error
            else {
                res.status(401).send('Incorrect password.');
            }
        }
        
        // Otherwise
        else {

            //Username must not exist in server
            res.status(401).send('Username does not exist in database. Please create an account.');
        }

    } catch (err) {
        console.error("Error occurred while signing in", err)
        res.status(500).send('Error signing in');
    }
})

// Define logout route
app.post('/logout', (req, res) => {

    // Set currentUser to null
    currentUser = null;

    // Redirect to homepage
    res.redirect('/');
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
app.delete("/posts/:id", async (req, res) => {

    const postID = parseInt(req.params.id);
    const post_username = await getUsernameFromPostID(postID);

    // check if user is correct user
    const authenticatedUser = checkLoggedInUser(post_username);

    if (!authenticatedUser) {
        res.status(401).send('Can only delete your own posts. Please log in as the user of the post you want to delete.');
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
        res.status(500).send('Error deleting post.');
    }
})

// Define edit route
app.patch("/posts/:id", async (req, res) => {

    // Get Post ID
    const postID = parseInt(req.params.id);
    const post_username = await getUsernameFromPostID(postID);

    // check if user is correct user
    const authenticatedUser = checkLoggedInUser(post_username);

    console.log("Post username: ", post_username);

    if (!authenticatedUser) {
        res.status(401).send('Can only edit your own posts. Please log in as the user of the post you want to edit.');
        console.log("Error: user cannot edit post");
        return;
    }

    console.log(`POST TO EDIT ID: ${postID}`);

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
        res.status(500).send('Error deleting post.');
    }
})

app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});