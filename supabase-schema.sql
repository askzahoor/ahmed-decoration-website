-- ==========================================================================
-- Ahmed Decoration & Fancy Ceiling — Full Supabase Database & Storage Setup
-- Paste this into your Supabase Dashboard -> SQL Editor -> Run
-- ==========================================================================

-- 1. Table for Service Photos & Videos
CREATE TABLE IF NOT EXISTS media_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  service_category TEXT NOT NULL CHECK (service_category IN ('pvc-ceiling', 'wallpaper', 'wall-panel', 'panaflex-decoration')),
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  title TEXT,
  url TEXT NOT NULL,
  storage_path TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view media_items"
  ON media_items FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert media_items"
  ON media_items FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can delete media_items"
  ON media_items FOR DELETE TO authenticated USING (true);

-- 2. Table for Shop Settings (WhatsApp, Facebook, Gmail, Hours, Address)
CREATE TABLE IF NOT EXISTS site_settings (
  id INT PRIMARY KEY DEFAULT 1,
  whatsapp TEXT DEFAULT '03148483281',
  facebook_url TEXT DEFAULT '',
  gmail TEXT DEFAULT '',
  business_hours TEXT DEFAULT '9:00 AM to 10:00 PM',
  address TEXT DEFAULT 'Kuchlak Bazar, Quetta Road, Near High School Kuchlak',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view site_settings"
  ON site_settings FOR SELECT USING (true);

CREATE POLICY "Authenticated users can update site_settings"
  ON site_settings FOR UPDATE TO authenticated USING (true);

-- 3. Table for Customer Inquiries (from Contact Us page)
CREATE TABLE IF NOT EXISTS inquiries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit inquiries"
  ON inquiries FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated users can view inquiries"
  ON inquiries FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete inquiries"
  ON inquiries FOR DELETE TO authenticated USING (true);

-- 4. Storage Bucket for Project Photos & Videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-media', 'project-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view project-media"
  ON storage.objects FOR SELECT USING (bucket_id = 'project-media');

CREATE POLICY "Authenticated users can upload project-media"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'project-media');

CREATE POLICY "Authenticated users can delete project-media"
  ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'project-media');
