/*
  # Create Merchants and Transactions Tables

  1. New Tables
    - `merchants`
      - `id` (uuid, primary key) - Unique merchant identifier
      - `wallet_address` (text, unique, not null) - Merchant's wallet address
      - `business_name` (text, not null) - Business name
      - `business_email` (text) - Contact email
      - `business_description` (text) - Business description
      - `total_earnings` (numeric, default 0) - Total earnings in USD
      - `total_transactions` (integer, default 0) - Total number of transactions
      - `created_at` (timestamptz, default now()) - Registration timestamp
      - `updated_at` (timestamptz, default now()) - Last update timestamp
      - `is_active` (boolean, default true) - Whether merchant account is active

    - `merchant_transactions`
      - `id` (uuid, primary key) - Unique transaction identifier
      - `merchant_id` (uuid, foreign key) - Reference to merchants table
      - `customer_wallet_address` (text) - Customer's wallet address
      - `amount` (numeric, not null) - Transaction amount in USD
      - `installments` (integer, default 4) - Number of installments
      - `payment_link_id` (uuid) - Reference to payment link if used
      - `status` (text, default 'pending') - Transaction status (pending, completed, failed)
      - `transaction_hash` (text) - Blockchain transaction hash
      - `created_at` (timestamptz, default now()) - Transaction timestamp

  2. Security
    - Enable RLS on both tables
    - Merchants can only read/update their own data
    - Merchants can only read their own transactions
    - Only authenticated users can create merchant accounts
*/

-- Create merchants table
CREATE TABLE IF NOT EXISTS merchants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  business_name text NOT NULL,
  business_email text,
  business_description text,
  total_earnings numeric DEFAULT 0,
  total_transactions integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  is_active boolean DEFAULT true
);

-- Create merchant_transactions table
CREATE TABLE IF NOT EXISTS merchant_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  customer_wallet_address text,
  amount numeric NOT NULL,
  installments integer DEFAULT 4,
  payment_link_id uuid REFERENCES payment_links(id) ON DELETE SET NULL,
  status text DEFAULT 'pending',
  transaction_hash text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_merchants_wallet ON merchants(wallet_address);
CREATE INDEX IF NOT EXISTS idx_merchant_transactions_merchant_id ON merchant_transactions(merchant_id);
CREATE INDEX IF NOT EXISTS idx_merchant_transactions_status ON merchant_transactions(status);
CREATE INDEX IF NOT EXISTS idx_merchant_transactions_created_at ON merchant_transactions(created_at DESC);

-- Enable RLS
ALTER TABLE merchants ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for merchants table
CREATE POLICY "Merchants can view own profile"
  ON merchants FOR SELECT
  TO authenticated
  USING (wallet_address = current_setting('request.jwt.claims', true)::json->>'wallet_address');

CREATE POLICY "Merchants can update own profile"
  ON merchants FOR UPDATE
  TO authenticated
  USING (wallet_address = current_setting('request.jwt.claims', true)::json->>'wallet_address')
  WITH CHECK (wallet_address = current_setting('request.jwt.claims', true)::json->>'wallet_address');

CREATE POLICY "Anyone can create merchant account"
  ON merchants FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for merchant_transactions table
CREATE POLICY "Merchants can view own transactions"
  ON merchant_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM merchants
      WHERE merchants.id = merchant_transactions.merchant_id
      AND merchants.wallet_address = current_setting('request.jwt.claims', true)::json->>'wallet_address'
    )
  );

CREATE POLICY "Merchants can insert own transactions"
  ON merchant_transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM merchants
      WHERE merchants.id = merchant_transactions.merchant_id
      AND merchants.wallet_address = current_setting('request.jwt.claims', true)::json->>'wallet_address'
    )
  );

-- Create function to update merchant stats
CREATE OR REPLACE FUNCTION update_merchant_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    UPDATE merchants
    SET 
      total_earnings = total_earnings + NEW.amount,
      total_transactions = total_transactions + 1,
      updated_at = now()
    WHERE id = NEW.merchant_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update merchant stats
CREATE TRIGGER update_merchant_stats_trigger
  AFTER INSERT OR UPDATE ON merchant_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_merchant_stats();
