-- Marketplace schema for Supabase / Postgres
-- Safe to run more than once.

-- Create listings table
CREATE TABLE IF NOT EXISTS listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  seller_email VARCHAR(255) NOT NULL,
  image_url TEXT,
  location VARCHAR(255) DEFAULT 'Palo Alto, CA',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES listings(id) ON DELETE CASCADE,
  buyer_email VARCHAR(255) NOT NULL,
  seller_email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create storage buckets for listing images (app defaults to NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET or "wall-photos")
INSERT INTO storage.buckets (id, name, public)
VALUES ('wall-photos', 'wall-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage policies
DROP POLICY IF EXISTS "Anyone can upload listing images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view listing images" ON storage.objects;

CREATE POLICY "Anyone can upload listing images" ON storage.objects
FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id IN ('wall-photos', 'listing-images'));

CREATE POLICY "Anyone can view listing images" ON storage.objects
FOR SELECT TO anon, authenticated
USING (bucket_id IN ('wall-photos', 'listing-images'));

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_listings_category ON listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_created_at ON listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_listing_id ON messages(listing_id);

-- Enable Row Level Security (RLS)
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Policies for listings (anyone can read/insert; owners can update)
DROP POLICY IF EXISTS "Anyone can view listings" ON listings;
DROP POLICY IF EXISTS "Anyone can create listings" ON listings;
DROP POLICY IF EXISTS "Users can update their own listings" ON listings;

CREATE POLICY "Anyone can view listings" ON listings
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can create listings" ON listings
FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Users can update their own listings" ON listings
FOR UPDATE TO authenticated
USING (seller_email = current_setting('request.jwt.claims', true)::json->>'email');

-- Policies for messages (anyone can read/insert)
DROP POLICY IF EXISTS "Anyone can view messages" ON messages;
DROP POLICY IF EXISTS "Anyone can create messages" ON messages;

CREATE POLICY "Anyone can view messages" ON messages
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can create messages" ON messages
FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Grant API roles access to public tables (required by newer Supabase API keys)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON PUBLIC.listings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON PUBLIC.messages TO anon, authenticated;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_listings_updated_at ON listings;
CREATE TRIGGER update_listings_updated_at BEFORE UPDATE ON listings
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

NOTIFY pgrst, 'reload schema';

-- Stripe Connect: listings sold status
ALTER TABLE listings ADD COLUMN IF NOT EXISTS sold BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS sold_at TIMESTAMP WITH TIME ZONE;

-- Stripe Connect: seller accounts keyed by the email on listings
CREATE TABLE IF NOT EXISTS seller_accounts (
  email VARCHAR(255) PRIMARY KEY,
  stripe_account_id VARCHAR(255) UNIQUE NOT NULL,
  charges_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  details_submitted BOOLEAN NOT NULL DEFAULT FALSE,
  onboarding_complete BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stripe Connect: paid orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES listings(id) ON DELETE SET NULL,
  seller_email VARCHAR(255) NOT NULL,
  buyer_email VARCHAR(255),
  stripe_account_id VARCHAR(255) NOT NULL,
  stripe_checkout_session_id VARCHAR(255) UNIQUE NOT NULL,
  stripe_payment_intent_id VARCHAR(255),
  amount_total INTEGER NOT NULL,
  platform_fee INTEGER NOT NULL DEFAULT 0,
  currency VARCHAR(10) NOT NULL DEFAULT 'usd',
  status VARCHAR(50) NOT NULL DEFAULT 'paid',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_listing_id ON orders(listing_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_email ON orders(seller_email);
CREATE INDEX IF NOT EXISTS idx_seller_accounts_stripe_account_id ON seller_accounts(stripe_account_id);

ALTER TABLE seller_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view seller accounts" ON seller_accounts;
DROP POLICY IF EXISTS "Anyone can create seller accounts" ON seller_accounts;
DROP POLICY IF EXISTS "Anyone can update seller accounts" ON seller_accounts;
CREATE POLICY "Anyone can view seller accounts" ON seller_accounts
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can create seller accounts" ON seller_accounts
FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can update seller accounts" ON seller_accounts
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can view orders" ON orders;
DROP POLICY IF EXISTS "Anyone can create orders" ON orders;
CREATE POLICY "Anyone can view orders" ON orders
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can create orders" ON orders
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can mark listings sold" ON listings;
CREATE POLICY "Anyone can mark listings sold" ON listings
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON PUBLIC.seller_accounts TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON PUBLIC.orders TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
