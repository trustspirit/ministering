-- Cast sheet for the ward Christmas film "그가 오시리라" (he-shall-come on GitHub Pages).
-- Anyone with the page link may write their name next to a part. The table is deliberately tiny and
-- self-contained: one row per speaking part (18 fixed keys), a short name, nothing else. It touches no
-- other table, and no ministering data is reachable through these grants or policies.

CREATE TABLE public.nativity_readers (
  role text PRIMARY KEY CHECK (role IN (
    'narr1', 'narr2', 'narr3', 'narr4', 'narr5', 'isaiah', 'micah', 'nephi', 'visionAngel',
    'benjamin', 'alma', 'samuel', 'gabriel', 'angel', 'magi', 'lord', 'josephSmith', 'apostle')),
  name text NOT NULL DEFAULT '' CHECK (char_length(name) <= 30 AND name = btrim(name))
);

ALTER TABLE public.nativity_readers ENABLE ROW LEVEL SECURITY;

-- Only what the page needs: read the list, add a name, change a name. No delete (clearing is name = '').
REVOKE ALL ON public.nativity_readers FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.nativity_readers TO anon, authenticated;

CREATE POLICY "cast sheet is readable by anyone" ON public.nativity_readers
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "anyone may fill in a part" ON public.nativity_readers
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "anyone may change a name" ON public.nativity_readers
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
