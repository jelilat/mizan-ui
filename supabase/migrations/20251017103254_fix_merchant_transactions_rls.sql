/*
  # Fix Merchant Transactions RLS Policies

  1. Changes
    - Drop existing RLS policies that rely on JWT authentication
    - Create new permissive policies for public access
    - Allow public to view and insert transactions

  2. Security
    - Public can select transactions (needed to display in dashboard)
    - Public can insert transactions (needed for payment processing)
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Merchants can view own transactions" ON merchant_transactions;
DROP POLICY IF EXISTS "Merchants can insert own transactions" ON merchant_transactions;

-- Create new policies for public access
CREATE POLICY "Anyone can view transactions"
  ON merchant_transactions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert transactions"
  ON merchant_transactions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
