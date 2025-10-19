-- Drop the existing function if it exists, to allow for return type changes.
DROP FUNCTION IF EXISTS get_messages_with_likes(uuid, uuid);

-- Create or replace the RPC function to fetch messages with like counts, user like status, and parent message details.
CREATE OR REPLACE FUNCTION get_messages_with_likes(p_room_id uuid, p_user_id uuid)
RETURNS TABLE (
  id uuid,
  content text,
  created_at timestamptz,
  user_id uuid,
  nickname text,
  avatar_url text,
  like_count bigint,
  is_liked boolean,
  parent_message_id uuid,
  parent_message_content text,
  parent_message_created_at timestamptz,
  parent_message_user_id uuid,
  parent_message_nickname text,
  parent_message_avatar_url text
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
    ) AS is_liked,
    pm.id AS parent_message_id,
    pm.content AS parent_message_content,
    pm.created_at AS parent_message_created_at,
    pm.user_id AS parent_message_user_id,
    pu.nickname AS parent_message_nickname,
    pu.avatar_url AS parent_message_avatar_url
  FROM
    messages AS m
  JOIN
    users AS u ON m.user_id = u.id
  LEFT JOIN
    message_likes AS ml ON m.id = ml.message_id
  LEFT JOIN
    messages AS pm ON m.parent_message_id = pm.id
  LEFT JOIN
    users AS pu ON pm.user_id = pu.id
  WHERE
    m.chatroom_id = p_room_id
  GROUP BY
    m.id, u.nickname, u.avatar_url, pm.id, pm.content, pm.created_at, pm.user_id, pu.nickname, pu.avatar_url
  ORDER BY
    m.created_at ASC;
END;
$$ LANGUAGE plpgsql;