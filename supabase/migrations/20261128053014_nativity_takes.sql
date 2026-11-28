-- Recorded lines for the ward Christmas film "그가 오시리라" (script.html on GitHub Pages).
-- Readers record a line in the browser and send it here. The audio is people's voices, so the bucket
-- is private and the page may only ADD files: no listing, reading, replacing or deleting through the
-- public key. Each take gets a new file name; the small table below points at the latest take per line
-- so the page can show what has been recorded. Files are collected later with the project's own keys.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('nativity-takes', 'nativity-takes', false, 3145728,
        ARRAY['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/aac', 'audio/mpeg'])
ON CONFLICT (id) DO NOTHING;

-- "<cue number>/<role>-<timestamp>.<ext>", nothing else, and only into this bucket.
CREATE POLICY "nativity takes: anyone may add a recording" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'nativity-takes'
              AND name ~ '^[0-9]{1,3}/[A-Za-z0-9]{1,16}-[0-9]{10,16}\.(webm|ogg|m4a|mp4|aac|mp3)$');

CREATE TABLE public.nativity_takes (
  cue smallint PRIMARY KEY CHECK (cue BETWEEN 1 AND 300),
  role text NOT NULL CHECK (role IN (
    'narr1', 'narr2', 'narr3', 'narr4', 'narr5', 'isaiah', 'micah', 'nephi', 'visionAngel',
    'benjamin', 'alma', 'samuel', 'gabriel', 'angel', 'magi', 'lord', 'josephSmith', 'apostle', 'all')),
  path text NOT NULL CHECK (path ~ '^[0-9]{1,3}/[A-Za-z0-9]{1,16}-[0-9]{10,16}\.(webm|ogg|m4a|mp4|aac|mp3)$'),
  reader text NOT NULL DEFAULT '' CHECK (char_length(reader) <= 30),
  seconds real NOT NULL CHECK (seconds > 0 AND seconds <= 30),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nativity_takes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.nativity_takes FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.nativity_takes TO anon, authenticated;

CREATE POLICY "takes list is readable by anyone" ON public.nativity_takes
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "anyone may record a line" ON public.nativity_takes
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "anyone may re-record a line" ON public.nativity_takes
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
