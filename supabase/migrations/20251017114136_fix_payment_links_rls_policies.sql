/*
  # Fix Payment Links RLS Policies

  1. Changes
    - Drop existing restrictive RLS policies that use auth.uid()
    - Add open policies to allow anyone to insert and read payment links
    - Since we're using wallet-based authentication without Supabase Auth, we need permissive policies
    - The indexer will manage the data integrity

  2. Security Notes
    - Payment links are meant to be publicly accessible for payments
    - Merchants create links through the frontend with their wallet-connected merchant_id
    - The indexer will handle updates based on onchain events
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Merchants can create payment links" ON payment_links;
DROP POLICY IF EXISTS "Merchants can view own payment links" ON payment_links;
DROP POLICY IF EXISTS "Merchants can update own payment links" ON payment_links;
DROP POLICY IF EXISTS "Anyone can view active payment links" ON payment_links;

-- Allow anyone to insert payment links
CREATE POLICY "Anyone can create payment links"
  ON payment_links FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anyone to view payment links
CREATE POLICY "Anyone can view payment links"
  ON payment_links FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow anyone to update payment links (for indexer)
CREATE POLICY "Anyone can update payment links"
  ON payment_links FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);
