-- CampusConnect database schema + seed data
-- Milestone 3 - Software Engineering Lab, GIU
-- Unchanged from the Milestone 1 schema (no columns/relationships were
-- added or altered while building the backend). Run this against a fresh
-- database to create all tables, constraints, indexes, and seed data.

DROP TABLE IF EXISTS interactions CASCADE;
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS memberships CASCADE;
DROP TABLE IF EXISTS communities CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    username        VARCHAR(50)  NOT NULL UNIQUE,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    is_admin        BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE communities (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT         NOT NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- resolves the many-to-many between users and communities
CREATE TABLE memberships (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER   NOT NULL REFERENCES users(id)       ON DELETE CASCADE,
    community_id    INTEGER   NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    joined_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, community_id)
);

CREATE TABLE posts (
    id              SERIAL PRIMARY KEY,
    title           VARCHAR(200) NOT NULL,
    body            TEXT         NOT NULL,
    user_id         INTEGER      NOT NULL REFERENCES users(id)       ON DELETE CASCADE,
    community_id    INTEGER      NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE comments (
    id              SERIAL PRIMARY KEY,
    body            TEXT      NOT NULL,
    user_id         INTEGER   NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id         INTEGER   NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- an interaction targets either a community or a post, never both/neither
CREATE TABLE interactions (
    id               SERIAL PRIMARY KEY,
    user_id          INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    community_id     INTEGER     REFERENCES communities(id) ON DELETE CASCADE,
    post_id          INTEGER     REFERENCES posts(id) ON DELETE CASCADE,
    interaction_type VARCHAR(20) NOT NULL CHECK (interaction_type IN ('joined', 'viewed', 'commented')),
    created_at       TIMESTAMP   NOT NULL DEFAULT NOW(),
    CONSTRAINT interaction_target_check CHECK (
        (community_id IS NOT NULL AND post_id IS NULL)
        OR
        (community_id IS NULL AND post_id IS NOT NULL)
    )
);

CREATE INDEX idx_interactions_user_id ON interactions(user_id);
CREATE INDEX idx_interactions_community_id ON interactions(community_id);
CREATE INDEX idx_interactions_post_id ON interactions(post_id);
CREATE INDEX idx_memberships_user_id ON memberships(user_id);
CREATE INDEX idx_posts_community_id ON posts(community_id);
CREATE INDEX idx_comments_post_id ON comments(post_id);


-- seed data
-- NOTE: password_hash values below are real bcrypt hashes of the password
-- "password123" (and "adminpass" for the admin account), generated with the
-- same BCRYPT_SALT_ROUNDS this API uses, so you can log in with the seeded
-- accounts immediately after running this file. See backend/README.md for
-- the full list of seeded usernames/passwords.

INSERT INTO users (username, email, password_hash, is_admin) VALUES
('salahh',        'salah.hussein@giu.edu',      '$2b$10$v5e5xLmFcc56oK8APFzTHeog1PCaWXAVPmOjYG0ikGyCRaxfc7psq', FALSE),
('nadeen_e',      'nadeen.elnagar@giu.edu',     '$2b$10$v5e5xLmFcc56oK8APFzTHeog1PCaWXAVPmOjYG0ikGyCRaxfc7psq', FALSE),
('youssef.a',     'youssef.attia@giu.edu',      '$2b$10$v5e5xLmFcc56oK8APFzTHeog1PCaWXAVPmOjYG0ikGyCRaxfc7psq', FALSE),
('youssef.h',     'youssef.hewedy@giu.edu',     '$2b$10$v5e5xLmFcc56oK8APFzTHeog1PCaWXAVPmOjYG0ikGyCRaxfc7psq', FALSE),
('eyad_morsi',    'eyad.morsi@giu.edu',         '$2b$10$v5e5xLmFcc56oK8APFzTHeog1PCaWXAVPmOjYG0ikGyCRaxfc7psq', FALSE),
('abdo_saber',    'abdelrahman.saber@giu.edu',  '$2b$10$v5e5xLmFcc56oK8APFzTHeog1PCaWXAVPmOjYG0ikGyCRaxfc7psq', FALSE),
('wassem_e',      'wassem.elshafaii@giu.edu',   '$2b$10$v5e5xLmFcc56oK8APFzTHeog1PCaWXAVPmOjYG0ikGyCRaxfc7psq', FALSE),
('admin_mona',    'mona.admin@giu.edu',         '$2b$10$o9YB5X895qVciFLftb9dVuNc.LKFX1wgvt8VV/8ccox8YyIXEFBU.', TRUE);

INSERT INTO communities (name, description) VALUES
('CS Class of 2027',      'Year group for Computer Science students graduating in 2027.'),
('Robotics Club',         'For students building and competing with robots.'),
('Study Circle: Algorithms', 'Weekly study group working through algorithms coursework together.'),
('GIU Football Fans',     'Community for students who follow and play football on campus.'),
('Photography Society',   'Sharing and critiquing photos taken around campus and beyond.');

INSERT INTO memberships (user_id, community_id) VALUES
(1, 1), (1, 3),
(2, 1), (2, 4),
(3, 2), (3, 3),
(4, 1), (4, 2), (4, 5),
(5, 3),
(6, 4),
(7, 1), (7, 5);

INSERT INTO posts (title, body, user_id, community_id) VALUES
('Welcome to the 2027 year group!', 'Excited to kick off this community — introduce yourselves below.', 1, 1),
('Anyone free for a study session tonight?', 'Working through dynamic programming, could use company.', 3, 3),
('Robotics Club recruitment starts next week', 'We are looking for new members for the spring competition team.', 3, 2),
('Match day recap', 'GIU beat the visiting team 3-1 yesterday, great atmosphere.', 6, 4),
('Best campus spots for photos', 'Sharing a few of my favorite locations for evening shots.', 7, 5),
('Big-O cheat sheet', 'Made a quick reference sheet for common complexity classes, happy to share.', 5, 3);

INSERT INTO comments (body, user_id, post_id) VALUES
('Welcome everyone, looking forward to a great year!', 2, 1),
('Count me in for tonight, what time works?', 5, 2),
('Sending you the sheet, this will help a lot.', 3, 6),
('Great recap, wish I could have been there.', 2, 4),
('These are gorgeous, what camera do you use?', 4, 5),
('Signing up for the recruitment session!', 4, 3);

INSERT INTO interactions (user_id, community_id, post_id, interaction_type, created_at) VALUES
(1, 1, NULL, 'joined', NOW() - INTERVAL '10 days'),
(1, 3, NULL, 'joined', NOW() - INTERVAL '9 days'),
(1, NULL, 2, 'viewed', NOW() - INTERVAL '8 days'),
(2, 1, NULL, 'joined', NOW() - INTERVAL '10 days'),
(2, 4, NULL, 'joined', NOW() - INTERVAL '7 days'),
(2, NULL, 1, 'commented', NOW() - INTERVAL '9 days'),
(2, NULL, 4, 'viewed', NOW() - INTERVAL '3 days'),
(3, 2, NULL, 'joined', NOW() - INTERVAL '12 days'),
(3, 3, NULL, 'joined', NOW() - INTERVAL '12 days'),
(3, NULL, 6, 'commented', NOW() - INTERVAL '2 days'),
(4, 1, NULL, 'joined', NOW() - INTERVAL '11 days'),
(4, 2, NULL, 'joined', NOW() - INTERVAL '11 days'),
(4, 5, NULL, 'joined', NOW() - INTERVAL '6 days'),
(4, NULL, 3, 'commented', NOW() - INTERVAL '5 days'),
(4, NULL, 5, 'commented', NOW() - INTERVAL '4 days'),
(5, 3, NULL, 'joined', NOW() - INTERVAL '9 days'),
(5, NULL, 2, 'commented', NOW() - INTERVAL '8 days'),
(5, NULL, 6, 'viewed', NOW() - INTERVAL '1 day'),
(6, 4, NULL, 'joined', NOW() - INTERVAL '7 days'),
(6, NULL, 4, 'viewed', NOW() - INTERVAL '3 days'),
(7, 1, NULL, 'joined', NOW() - INTERVAL '6 days'),
(7, 5, NULL, 'joined', NOW() - INTERVAL '6 days'),
(7, NULL, 5, 'viewed', NOW() - INTERVAL '2 days');
