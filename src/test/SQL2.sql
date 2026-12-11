-- Visualizzazione di post con aggregati delle interazioni SELECT posts.*, COUNT(interactions)
-- Filtrare i post per Data WHERE
-- Filtrare le interazioni aggregate per città e data interazione

-- SELECT
--     p.title,
--     i.id AS interaction_id,
--     i.type,
--     i.content,
--     i.created_at,
--     u.id AS actor_id,
--     u.nickname
-- FROM
--     posts p
--     JOIN interactions i ON p.id = i.post_id
--     JOIN users u ON u.id = p.user_id
-- WHERE
--     u.nickname LIKE 'Arnold';

-- Filtrare le interazioni aggregate per città e data interazione

SELECT u.city, i.type, DATE_FORMAT(i.created_at, '%Y-%m-%d') AS day, count(type) AS istances
FROM interactions i
    JOIN users u ON i.user_id = u.id
WHERE
    i.created_at > "2026-01-27T10:00:00.000Z"
    AND u.city LIKE "Thal"
GROUP BY
    u.city,
    DATE_FORMAT(i.created_at, '%Y-%m-%d'),
    i.type;

-- Filtrare i post per Data WHERE

SELECT id, user_id, title, DATE_FORMAT(created_at, '%Y-%m-%d') as day
FROM posts
WHERE
    DATE_FORMAT(created_at, '%Y-%m-%d') > "2026-02-28"

-- Visualizzazione di post con aggregati delle interazioni 
-- SELECT posts.*, COUNT(interactions)

SELECT p.id, p.title, i.type, count(i.type) AS interactions from posts p 
JOIN interactions i ON p.id = i.post_id
GROUP BY p.id, p.title, i.type