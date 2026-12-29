CREATE DATABASE IF NOT EXISTS tongue_node;

USE tongue_node;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nickname VARCHAR(50) NOT NULL UNIQUE,
    age INT NOT NULL,
    city VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) not null,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_post_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS interactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    post_id INT NOT NULL,
    type ENUM('like', 'comment') NOT NULL,
    content VARCHAR(500) null,
    

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_interaction_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_interaction_post FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
);

INSERT INTO users (nickname, age, city) VALUES 
('Arnold', 78, 'Thal'),
('WriterOnly', 30, 'Berlin'),
('LikerOnly', 22, 'Madrid'),
('PowerUser', 28, 'Madrid'),
('SocialStar', 35, 'Amsterdam'),
('CasualDave', 40, 'London'),
('GhostReader', 19, 'London'),
('TheLoner', 25, 'Rome'),
('Jackie Chan', 70, 'Hong Kong'),
('Chris Bumstead', 30, 'Toronto');

INSERT INTO posts (user_id, title, created_at) VALUES
(1, 'I will be back',          '2026-01-10 09:00:00'),
(2, 'Berlin Nightlife',        '2026-01-25 22:00:00'),
(4, 'Tapas Tour',              '2026-02-14 12:00:00'),
(5, 'Last Minute of February', '2026-02-28 23:30:00'),
(4, 'Tech in Spain',           '2026-03-05 15:00:00'),
(5, 'Canals of Amsterdam',     '2026-04-18 11:00:00'),
(6, 'London Fog',              '2026-05-30 08:00:00'),
(8, 'Nobody Reads This',       '2026-06-20 09:00:00');

INSERT INTO interactions (user_id, post_id, type, content, created_at) VALUES 
-- Post 1 "I will be back" — 3 likes, 2 comments
(3, 1, 'like', NULL, '2026-01-11 10:00:00'),
(4, 1, 'like', NULL, '2026-01-12 18:30:00'),
(9, 1, 'like', NULL, '2026-02-02 09:00:00'),
(6, 1, 'comment', 'Classic line!', '2026-01-15 20:00:00'),
(10, 1, 'comment', 'Legend!', '2026-03-20 13:00:00'),

-- Post 2 "Berlin Nightlife" — 4 likes, 3 comments
(3, 2, 'like', NULL, '2026-01-26 09:00:00'),
(5, 2, 'like', NULL, '2026-01-26 11:00:00'),
(7, 2, 'like', NULL, '2026-02-10 16:00:00'),
(9, 2, 'like', NULL, '2026-03-01 08:00:00'),
(4, 2, 'comment', 'Best city ever.', '2026-01-26 14:00:00'),
(6, 2, 'comment', 'Been there!', '2026-01-28 15:00:00'),
(1, 2, 'comment', 'Great post!', '2026-04-02 11:30:00'),

-- Post 3 "Tapas Tour" — 3 likes, 1 comment
(5, 3, 'like', NULL, '2026-02-15 18:00:00'),
(1, 3, 'like', NULL, '2026-02-20 19:00:00'),
(3, 3, 'like', NULL, '2026-03-31 23:59:00'),              -- caso limite: ultimo minuto di marzo
(6, 3, 'comment', 'Hungry now.', '2026-04-01 00:00:00'),  -- caso limite: primo istante di aprile

-- Post 4 "Last Minute of February" — 2 likes, 1 comment
(4, 4, 'like', NULL, '2026-03-01 00:15:00'),
(9, 4, 'like', NULL, '2026-03-02 10:00:00'),
(10, 4, 'comment', 'Last-minute gem.', '2026-03-03 12:00:00'),

-- Post 5 "Tech in Spain" — 3 likes, 2 comments
(3, 5, 'like', NULL, '2026-03-06 09:00:00'),
(7, 5, 'like', NULL, '2026-03-07 21:00:00'),
(9, 5, 'like', NULL, '2026-05-10 10:00:00'),
(5, 5, 'comment', 'Very true.', '2026-03-08 16:00:00'),
(6, 5, 'comment', 'Interesting read.', '2026-03-09 18:00:00'),

-- Post 6 "Canals of Amsterdam" — 2 likes, 3 comments
(3, 6, 'like', NULL, '2026-04-19 13:00:00'),
(10, 6, 'like', NULL, '2026-04-25 09:00:00'),
(4, 6, 'comment', 'Beautiful!', '2026-04-19 14:00:00'),
(6, 6, 'comment', 'On my list.', '2026-04-20 15:00:00'),
(9, 6, 'comment', 'Stunning view.', '2026-06-05 16:00:00'),

-- Post 7 "London Fog" — 2 likes, 2 comments
(3, 7, 'like', NULL, '2026-06-03 12:00:00'),
(10, 7, 'like', NULL, '2026-07-15 13:00:00'),
(4, 7, 'comment', 'I love London!', '2026-06-01 10:00:00'),
(5, 7, 'comment', 'So grey, so charming.', '2026-06-02 11:00:00');

-- Post 8 "Nobody Reads This" — 0 likes, 0 comments