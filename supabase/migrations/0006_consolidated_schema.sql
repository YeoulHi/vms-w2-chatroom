-- This is a consolidated schema migration that reflects the final state of the database design.
-- It combines the changes from migrations 0002 through 0005.
-- It is intended for setting up a new database from scratch.

-- Ensures pgcrypto is available for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Trigger function to update the 'updated_at' column automatically
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';

-- 1. Users Table (with avatar_url and nullable password)
CREATE TABLE IF NOT EXISTS public.users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    nickname TEXT NOT NULL,
    avatar_url TEXT,
    password TEXT, -- Made nullable for Supabase Auth integration
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE public.users IS 'User profile information, synced from auth.users.';
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

CREATE OR REPLACE TRIGGER update_users_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Chatrooms Table
CREATE TABLE IF NOT EXISTS public.chatrooms (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    creator_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE public.chatrooms IS 'Stores information about created chat rooms.';
ALTER TABLE public.chatrooms DISABLE ROW LEVEL SECURITY;

CREATE OR REPLACE TRIGGER update_chatrooms_updated_at
BEFORE UPDATE ON public.chatrooms
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Messages Table (with reply and soft-delete support)
CREATE TABLE IF NOT EXISTS public.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    chatroom_id uuid NOT NULL REFERENCES public.chatrooms(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    content TEXT,
    parent_message_id uuid REFERENCES public.messages(id) ON DELETE SET NULL,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE public.messages IS 'Contains all chat messages for all rooms.';
ALTER TABLE public.messages DISABLE ROW LEVEL SECURITY;

CREATE OR REPLACE TRIGGER update_messages_updated_at
BEFORE UPDATE ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Message Likes Table
CREATE TABLE IF NOT EXISTS public.message_likes (
    message_id uuid NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (message_id, user_id)
);

COMMENT ON TABLE public.message_likes IS 'Tracks user likes on messages.';
ALTER TABLE public.message_likes DISABLE ROW LEVEL SECURITY;

-- 5. Function and Trigger for syncing new users from auth.users
-- This is the final version from migration 0005.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, nickname, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    -- If nickname is not provided, use the part of the email before the @ symbol
    COALESCE(NEW.raw_user_meta_data->>'nickname', split_part(NEW.email, '@', 1)),
    -- Use the avatar_url from metadata, or NULL if not provided
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
