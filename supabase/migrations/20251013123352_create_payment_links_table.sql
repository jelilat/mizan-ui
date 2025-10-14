/*
  # Create Payment Links Table

  1. New Tables
    - `payment_links`
      - `id` (uuid, primary key) - Unique identifier for the payment link
      - `link_id` (text, unique) - Short unique ID used in the URL
      - `merchant_id` (uuid) - Reference to the merchant who created the link
      - `amount` (numeric) - Payment amount in dollars
      - `description` (text) - Description of what the payment is for
      - `status` (text) - Status of the payment link (active, paid, expired, cancelled)
      - `paid_at` (timestamptz) - Timestamp when payment was completed
      - `expires_at` (timestamptz) - Optional expiration date for the link
      - `created_at` (timestamptz) - Timestamp when link was created
      - `updated_at` (timestamptz) - Timestamp when link was last updated

  2. Security
    - Enable RLS on `payment_links` table
    - Add policy for merchants to create their own payment links
    - Add policy for merchants to view their own payment links
    - Add policy for merchants to update their own payment links
    - Add policy for public to view active payment links (for payment processing)

  3. Indexes
    - Index on `link_id` for fast lookups
    - Index on `merchant_id` for filtering by merchant
    - Index on `status` for filtering by status

  4. Notes
    - Payment links can be shared publicly but only the merchant can manage them
    - The `link_id` is a short unique identifier used in URLs
    - Status values: 'active', 'paid', 'expired', 'cancelled'
*/

-- Create payment_links table
CREATE TABLE IF NOT EXISTS payment_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id text UNIQUE NOT NULL,
  merchant_id uuid NOT NULL,
  amount numeric(10, 2) NOT NULL CHECK (amount > 0),
  description text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paid', 'expired', 'cancelled')),
  paid_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_payment_links_link_id ON payment_links(link_id);
CREATE INDEX IF NOT EXISTS idx_payment_links_merchant_id ON payment_links(merchant_id);
CREATE INDEX IF NOT EXISTS idx_payment_links_status ON payment_links(status);

-- Enable RLS
ALTER TABLE payment_links ENABLE ROW LEVEL SECURITY;

-- Policy: Merchants can create their own payment links
CREATE POLICY "Merchants can create payment links"
  ON payment_links FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = merchant_id);

-- Policy: Merchants can view their own payment links
CREATE POLICY "Merchants can view own payment links"
  ON payment_links FOR SELECT
  TO authenticated
  USING (auth.uid() = merchant_id);

-- Policy: Merchants can update their own payment links
CREATE POLICY "Merchants can update own payment links"
  ON payment_links FOR UPDATE
  TO authenticated
  USING (auth.uid() = merchant_id)
  WITH CHECK (auth.uid() = merchant_id);

-- Policy: Anyone can view active payment links (for payment processing)
CREATE POLICY "Anyone can view active payment links"
  ON payment_links FOR SELECT
  TO anon
  USING (status = 'active');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_payment_links_updated_at
  BEFORE UPDATE ON payment_links
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
