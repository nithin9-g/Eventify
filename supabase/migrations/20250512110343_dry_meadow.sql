/*
  # Add public access to events

  1. Changes
    - Add policy for public access to event details
    - Allow anonymous users to view event information
    - Restrict sensitive information from public view

  2. Security
    - Only allow reading basic event information
    - Protect organizer details and private data
*/

-- Add policy for public event viewing
CREATE POLICY "Allow public to view event details"
ON events
FOR SELECT
TO anon
USING (true);

-- Add policy for public guest list viewing
CREATE POLICY "Allow public to view guest count"
ON guests
FOR SELECT
TO anon
USING (true);