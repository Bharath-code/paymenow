-- =====================================================
-- Migration: Create lifetime_deals table and update_user_plan RPC
-- Purpose: Track lifetime deal purchases and update user plans from webhooks
-- =====================================================

-- 1. Create lifetime_deals table for tracking limited lifetime deals
CREATE TABLE IF NOT EXISTS public.lifetime_deals (
    id INTEGER PRIMARY KEY DEFAULT 1,
    total_available INTEGER DEFAULT 100,
    claimed_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insert initial row (only if not exists)
INSERT INTO public.lifetime_deals (id, total_available, claimed_count) 
VALUES (1, 100, 0)
ON CONFLICT (id) DO NOTHING;

-- 2. Enable RLS but allow public read access
ALTER TABLE public.lifetime_deals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read lifetime_deals" ON public.lifetime_deals;
CREATE POLICY "Anyone can read lifetime_deals" ON public.lifetime_deals
    FOR SELECT USING (true);

-- 3. Enable realtime for marketing site banner
ALTER PUBLICATION supabase_realtime ADD TABLE public.lifetime_deals;

-- 4. Create RPC function to update user plan (called from webhook)
CREATE OR REPLACE FUNCTION public.update_user_plan(
    target_user_id UUID,
    new_plan TEXT,
    secret_key TEXT
)
RETURNS VOID AS $$
BEGIN
    -- Validate the plan value
    IF new_plan NOT IN ('free', 'pro', 'lifetime') THEN
        RAISE EXCEPTION 'Invalid plan: %. Must be free, pro, or lifetime', new_plan;
    END IF;

    -- Validate secret key matches webhook secret
    IF secret_key IS NULL OR secret_key != current_setting('app.settings.webhook_secret', true) THEN
        RAISE EXCEPTION 'Invalid or missing secret key';
    END IF;

    -- Update user's plan in profiles table
    UPDATE public.profiles 
    SET plan = new_plan, updated_at = timezone('utc'::text, now())
    WHERE id = target_user_id;

    -- If lifetime plan purchased, increment the claimed counter
    IF new_plan = 'lifetime' THEN
        UPDATE public.lifetime_deals 
        SET claimed_count = claimed_count + 1
        WHERE id = 1 AND claimed_count < total_available;
        
        -- Check if we actually incremented (deal still available)
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Lifetime deal no longer available';
        END IF;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Grant execute permission on the function
GRANT EXECUTE ON FUNCTION public.update_user_plan(UUID, TEXT, TEXT) TO service_role;
