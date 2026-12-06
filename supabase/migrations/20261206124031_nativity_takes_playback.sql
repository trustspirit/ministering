-- Let the cast sheet and script page of "그가 오시리라" play back recorded lines. Anyone with the
-- page's link (and so the public key) may now read takes in the nativity-takes bucket. They still
-- cannot replace (no UPDATE policy) or delete (no DELETE policy) anything; the bucket stays non-public,
-- so files are only served to requests that carry the key.

CREATE POLICY "nativity takes: anyone may play a recording" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'nativity-takes');
