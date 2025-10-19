-- Create the RPC function to fetch messages with like counts and user like status.
CREATE OR REPLACE FUNCTION get_messages_with_likes(p_room_id uuid, p_user_id uuid)
RETURNS TABLE (
  id uuid,
  content text,
  created_at timestamptz,
  user_id uuid,
  nickname text,
  avatar_url text,
  like_count bigint,
  is_liked boolean
)
AS $$
BEGIN
  RETURN QUERY
  SELECT
    m.id,
    m.content,
    m.created_at,
    m.user_id,
    u.nickname,
    u.avatar_url,
    COUNT(ml.user_id) AS like_count,
    EXISTS (
      SELECT 1
      FROM message_likes ml_user
      WHERE ml_user.message_id = m.id AND ml_user.user_id = p_user_id
    ) AS is_liked
  FROM
    messages AS m
  JOIN
    users AS u ON m.user_id = u.id
  LEFT JOIN
    message_likes AS ml ON m.id = ml.message_id
  WHERE
    m.chatroom_id = p_room_id
  GROUP BY
    m.id, u.nickname, u.avatar_url
  ORDER BY
    m.created_at ASC;
END;
$$ LANGUAGE plpgsql;