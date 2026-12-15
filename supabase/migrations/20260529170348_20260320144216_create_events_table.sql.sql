/*
  # Create events and guests tables with all required columns

  1. New Tables
    - `events` table with all event details
    - `guests` table with guest management
  
  2. Security
    - Enable RLS on both tables
    - Add policies for organizers and guests
*/

CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  type text NOT NULL,
  date text NOT NULL,
  time text NOT NULL,
  location text NOT NULL,
  description text,
  image_url text,
  is_multi_day boolean DEFAULT false,
  payment_enabled boolean DEFAULT false,
  weather_alert boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events ON DELETE CASCADE NOT NULL,
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  status text CHECK (status IN ('confirmed', 'declined', 'pending')) DEFAULT 'pending',
  payment_status text CHECK (payment_status IN ('pending', 'completed')) DEFAULT 'pending',
  gift_amount numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Event organizers can manage guests" ON guests;
DROP POLICY IF EXISTS "Guests can manage their own status" ON guests;
DROP POLICY IF EXISTS "Users can create their own events" ON events;
DROP POLICY IF EXISTS "Users can view their own events" ON events;
DROP POLICY IF EXISTS "Users can update their own events" ON events;
DROP POLICY IF EXISTS "Users can delete their own events" ON events;
DROP POLICY IF EXISTS "Allow public to view event details" ON events;

CREATE POLICY "Users can create their own events"
  ON events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Users can view their own events"
  ON events
  FOR SELECT
  TO authenticated
  USING (auth.uid() = organizer_id);

CREATE POLICY "Users can update their own events"
  ON events
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = organizer_id)
  WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Users can delete their own events"
  ON events
  FOR DELETE
  TO authenticated
  USING (auth.uid() = organizer_id);

CREATE POLICY "Allow public to view event details"
  ON events
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Event organizers can manage guests"
  ON guests
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM events
      WHERE events.id = guests.event_id
      AND events.organizer_id = auth.uid()
    )
  );

CREATE POLICY "Allow public to view guest count"
  ON guests
  FOR SELECT
  TO anon
  USING (true);