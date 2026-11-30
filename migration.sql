CREATE DATABASE tongue_node;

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
('LikerOnly', 22, 'Paris'),     
('PowerUser', 28, 'Madrid'),     
('SocialStar', 35, 'Amsterdam'),  
('CasualDave', 40, 'London'),     
('GhostReader', 19, 'Stockholm'),  
('TheLoner', 25, 'Rome'),
('Jackie Chan', 70, 'Hong Kong'),
('Chris Bumstead', 30, 'Canada');


INSERT INTO posts (user_id, title, created_at) VALUES 
(1, 'I will be back', '2026-03-24 08:00:00'),   
(2, 'Berlin Nightlife', '2026-03-01 10:00:00'),    
(4, 'Tapas Tour', '2026-03-10 08:30:00'),          
(4, 'Tech in Spain', '2026-03-20 15:00:00'),      
(5, 'Canals of Amsterdam', '2026-03-22 12:00:00'),        
(6, 'London Fog', '2026-03-23 09:00:00'),
(8, 'Nobody Reads This', '2026-03-25 09:00:00');

INSERT INTO interactions (user_id, post_id, type, content, published_at) VALUES 
-- Post 1 "I will be back" — 3 likes, 2 comments
(3, 1, 'like', NULL, '2026-03-24 09:00:00'),
(4, 1, 'like', NULL, '2026-03-24 10:00:00'),
(9, 1, 'like', NULL, '2026-03-24 11:00:00'),
(1, 1, 'comment', 'Classic line!', '2026-03-24 12:00:00'),
(10, 1, 'comment', 'Legend!', '2026-03-24 13:00:00'),

-- Post 2 "Berlin Nightlife" — 4 likes, 3 comments
(5, 2, 'like', NULL, '2026-03-11 09:00:00'),
(3, 2, 'like', NULL, '2026-03-11 10:00:00'),
(9, 2, 'like', NULL, '2026-03-11 11:00:00'),
(10, 2, 'like', NULL, '2026-03-11 12:00:00'),
(1, 2, 'comment', 'Great post!', '2026-03-12 11:30:00'),
(4, 2, 'comment', 'Best city ever.', '2026-03-12 14:00:00'),
(6, 2, 'comment', 'Been there!', '2026-03-12 15:00:00'),

-- Post 3 "Tapas Tour" — 2 likes, 1 comment
(5, 3, 'like', NULL, '2026-03-21 18:00:00'),
(1, 3, 'like', NULL, '2026-03-21 19:00:00'),
(6, 3, 'comment', 'Hungry now.', '2026-03-21 20:00:00'),

-- Post 4 "Tech in Spain" — 3 likes, 2 comments
(7, 4, 'like', NULL, '2026-03-23 15:00:00'),
(9, 4, 'like', NULL, '2026-03-23 16:00:00'),
(10, 4, 'like', NULL, '2026-03-23 17:00:00'),
(4, 4, 'comment', 'Very true.', '2026-03-23 16:00:00'),
(5, 4, 'comment', 'Interesting read.', '2026-03-23 18:00:00'),

-- Post 5 "Canals of Amsterdam" — 1 like, 3 comments
(3, 5, 'like', NULL, '2026-03-22 13:00:00'),
(1, 5, 'comment', 'Beautiful!', '2026-03-22 14:00:00'),
(6, 5, 'comment', 'On my list.', '2026-03-22 15:00:00'),
(9, 5, 'comment', 'Stunning view.', '2026-03-22 16:00:00'),

-- Post 6 "London Fog" — 2 likes, 2 comments
(4, 6, 'comment', 'I love London!', '2026-03-23 10:00:00'),
(5, 6, 'comment', 'So grey, so charming.', '2026-03-23 11:00:00'),
(3, 6, 'like', NULL, '2026-03-23 12:00:00'),
(10, 6, 'like', NULL, '2026-03-23 13:00:00');

-- Post 7 "Nobody Reads This" — 0 likes, 0 comments