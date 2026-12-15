/*
  # Create events and guests tables with proper relationships

  1. New Tables
    - `events`
      - `id` (uuid, primary key)
      - `organizer_id` (uuid, references auth.users)
      - `title` (text)
      - `type` (text)
      - `date` (text)
      - `time` (text)
      - `location` (text)
      - `description` (text)
      - `image_url` (text)
      - `is_multi_day` (boolean)
      - `payment_enabled` (boolean)
      - `weather_alert` (boolean)
      - `created_at` (timestamp)
    - `guests`
      - `id` (uuid, primary key)
      - `event_id` (uuid, references events)
      - `guest_name` (text)
      - `guest_email` (text)
      - `status` (text: confirmed/declined/pending)
      - `payment_status` (text: pending/completed)
      - `gift_amount` (numeric)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for event organizers and guests
*/

-- Create events table first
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

-- Create guests table with foreign key to events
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

-- Policy for organizers to manage guests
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

-- Policy for guests to view/update their own status
CREATE POLICY "Guests can manage their own status"
  ON guests
  FOR ALL
  TO authenticated
  USING (guest_email = auth.email());

-- Policy for organizers to manage their events
CREATE POLICY "Users can manage their own events"
  ON events
  FOR ALL
  TO authenticated
  USING (organizer_id = auth.uid());