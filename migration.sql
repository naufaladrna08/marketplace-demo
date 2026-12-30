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
