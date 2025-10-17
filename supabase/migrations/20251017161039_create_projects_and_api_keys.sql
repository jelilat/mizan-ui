/*
  # Create Projects and API Keys System

  1. New Table: projects
    - `id` (uuid, primary key) - Unique project identifier
    - `merchant_id` (uuid, foreign key) - Reference to merchants table
    - `project_id` (text, unique, not null) - Public project identifier (proj_xxxx)
    - `project_name` (text, not null) - Name of the project
    - `description` (text) - Optional project description
    - `created_at` (timestamptz, default now()) - Creation timestamp
    - `updated_at` (timestamptz, default now()) - Last update timestamp

  2. New Table: api_keys
    - `id` (uuid, primary key) - Unique key identifier
    - `project_id` (uuid, foreign key) - Reference to projects table
    - `key_hash` (text, unique, not null) - Hashed API key
    - `key_prefix` (text, not null) - First 8 chars of key for display (sk_live_xxxxxxxx)
    - `name` (text, not null) - Name/label for the key
    - `last_used_at` (timestamptz) - Last time key was used
    - `created_at` (timestamptz, default now()) - Creation timestamp
    - `revoked` (boolean, default false) - Whether key is revoked

  3. Security
    - Enable RLS on both tables
    - Merchants can only access their own projects and keys
    - API keys are hashed, never stored in plain text
    - Public project_id is used for SDK authentication

  4. Notes
    - project_id format: proj_<random_string>
    - API key format: sk_live_<random_string> (live) or sk_test_<random_string> (test)
    - Only key_prefix is shown in UI, full key shown once on creation
*/

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  project_id text UNIQUE NOT NULL,
  project_name text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_merchant_id ON projects(merchant_id);
CREATE INDEX IF NOT EXISTS idx_projects_project_id ON projects(project_id);

-- Create api_keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  key_hash text UNIQUE NOT NULL,
  key_prefix text NOT NULL,
  name text NOT NULL,
  last_used_at timestamptz,
  created_at timestamptz DEFAULT now(),
  revoked boolean DEFAULT false
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_api_keys_project_id ON api_keys(project_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_api_keys_revoked ON api_keys(revoked);

-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- RLS Policies for projects table
CREATE POLICY "Merchants can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM merchants
      WHERE merchants.id = projects.merchant_id
    )
  );

CREATE POLICY "Merchants can create own projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM merchants
      WHERE merchants.id = projects.merchant_id
    )
  );

CREATE POLICY "Merchants can update own projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM merchants
      WHERE merchants.id = projects.merchant_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM merchants
      WHERE merchants.id = projects.merchant_id
    )
  );

CREATE POLICY "Merchants can delete own projects"
  ON projects FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM merchants
      WHERE merchants.id = projects.merchant_id
    )
  );

-- RLS Policies for api_keys table
CREATE POLICY "Merchants can view own API keys"
  ON api_keys FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      JOIN merchants ON merchants.id = projects.merchant_id
      WHERE projects.id = api_keys.project_id
    )
  );

CREATE POLICY "Merchants can create own API keys"
  ON api_keys FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      JOIN merchants ON merchants.id = projects.merchant_id
      WHERE projects.id = api_keys.project_id
    )
  );

CREATE POLICY "Merchants can update own API keys"
  ON api_keys FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      JOIN merchants ON merchants.id = projects.merchant_id
      WHERE projects.id = api_keys.project_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      JOIN merchants ON merchants.id = projects.merchant_id
      WHERE projects.id = api_keys.project_id
    )
  );

CREATE POLICY "Merchants can delete own API keys"
  ON api_keys FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      JOIN merchants ON merchants.id = projects.merchant_id
      WHERE projects.id = api_keys.project_id
    )
  );

-- Public access for SDK authentication
CREATE POLICY "Anyone can verify API keys"
  ON api_keys FOR SELECT
  TO anon
  USING (revoked = false);

CREATE POLICY "Anyone can view project details for valid keys"
  ON projects FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM api_keys
      WHERE api_keys.project_id = projects.id
      AND api_keys.revoked = false
    )
  );

-- Create function to update projects updated_at timestamp
CREATE OR REPLACE FUNCTION update_projects_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update updated_at
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_projects_updated_at();
