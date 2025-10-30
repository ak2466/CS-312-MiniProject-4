DROP TABLE IF EXISTS blogs;
DROP TABLE IF EXISTS users;

CREATE TABLE IF NOT EXISTS users (
user_id VARCHAR(255) PRIMARY KEY,
password VARCHAR(255) NOT NULL,
name VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS blogs (
blog_id SERIAL PRIMARY KEY,
creator_user_id VARCHAR(255) NOT NULL,
title VARCHAR(255),
body TEXT,
date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT fk_user_id
    FOREIGN KEY (creator_user_id)
    REFERENCES users (user_id)
    ON DELETE CASCADE
    ON UPDATE NO ACTION
);

INSERT INTO users (
user_id, password, name
) VALUES (
'alookks', 'Password123', 'Alex'
);

INSERT INTO users (
user_id, password, name
) VALUES (
'petrichor', 'Password123', 'Grace'
);

INSERT INTO users (
user_id, password, name
) VALUES (
'kilosofsnow', 'Password256', 'Kilo'
);

INSERT INTO blogs (
creator_user_id, title, body
) VALUES (
'petrichor', 'First blog post', E'Hello everybody! This is Grace, and this is my first blog post! 
It\'s nice to meet you all!'
);

INSERT INTO blogs (
creator_user_id, title, body
) VALUES (
'alookks', 'hey', E'hi'
);

INSERT INTO blogs (
creator_user_id, title, body
) VALUES (
'kilosofsnow', '!!!', 'kilo kish wants to know..'
);

INSERT INTO blogs (
creator_user_id, title, body
) VALUES (
'petrichor', 'Listen to this song:', E'https://youtu.be/BEI_JcOFG7k?si=m_gQ_wJltQyMFl8D'
);

INSERT INTO blogs (
creator_user_id, title, body
) VALUES (
'alookks', 'has anyone been listening to the new oli xl album?', E'it\'s pretty good'
);