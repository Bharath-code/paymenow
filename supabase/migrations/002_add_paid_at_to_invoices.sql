-- Add paid_at to invoices table
ALTER TABLE public.invoices
ADD COLUMN IF NOT EXISTS paid_at timestamp with time zone;
