-- Lines read by everyone together are recorded by each reader separately and mixed later, so a take
-- belongs to a line AND a part: re-recording replaces only that reader's own voice on the line.
-- (The table was empty when this ran.) A take's role is always the reader's own part, never 'all'.
ALTER TABLE public.nativity_takes DROP CONSTRAINT nativity_takes_pkey;
ALTER TABLE public.nativity_takes ADD PRIMARY KEY (cue, role);
ALTER TABLE public.nativity_takes DROP CONSTRAINT nativity_takes_role_check;
ALTER TABLE public.nativity_takes ADD CONSTRAINT nativity_takes_role_check CHECK (role IN (
  'narr1', 'narr2', 'narr3', 'narr4', 'narr5', 'isaiah', 'micah', 'nephi', 'visionAngel',
  'benjamin', 'alma', 'samuel', 'gabriel', 'angel', 'magi', 'lord', 'josephSmith', 'apostle'));
