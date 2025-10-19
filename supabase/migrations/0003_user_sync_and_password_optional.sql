-- 1. Make the password column in public.users nullable
ALTER TABLE public.users ALTER COLUMN password DROP NOT NULL;

-- 2. Create a function to insert a new user into public.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, nickname)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'nickname'
  );
  RETURN NEW;
END;
$$;

-- 3. Create a trigger to call the function after a new user is created in auth.users
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
