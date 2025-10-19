-- 1. Add avatar_url column to public.users table
ALTER TABLE public.users ADD COLUMN avatar_url TEXT;

-- 2. Update the function to include avatar_url and handle potential nulls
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
