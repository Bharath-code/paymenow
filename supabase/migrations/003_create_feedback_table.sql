-- Create feedback table
CREATE TABLE public.feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    category TEXT DEFAULT 'feedback',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Policy for users to insert their own feedback
CREATE POLICY "Users can insert their own feedback" ON public.feedback
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Optional: Policy for admins to view all feedback (if you create an admin role)
-- CREATE POLICY "Admins can view all feedback" ON public.feedback
-- FOR SELECT USING (auth.role() = 'admin');
