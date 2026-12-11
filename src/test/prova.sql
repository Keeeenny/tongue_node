-- Le API dovranno infine consentire di visualizzare tutti i post con
-- gli aggregati delle interazioni, di filtrare i post per data
-- e di filtrare le interazioni aggregate dei post per città e data di interazione.

-- SELECT p.id, p.title, p.created_at, i.type
SELECT p.*, i.city, i.type, SUM(i.istances) as interactions
FROM posts p
    LEFT JOIN (
        SELECT i.post_id, u.city, i.type, count(*) AS istances
        FROM interactions i
            JOIN users u ON i.user_id = u.id
        WHERE
            i.created_at > "2026-01-22"
            AND u.city LIKE "Thal"
        GROUP BY
            i.post_id, u.city, i.type
    ) AS i ON p.id = i.post_id
WHERE
    DATE_FORMAT(p.created_at, '%Y-%m-%d') >= "2022-02-28"
GROUP BY
    p.id,
    p.title,
    i.city,
    i.type