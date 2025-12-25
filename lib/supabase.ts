import { createClient } from '@supabase/supabase-js';

// Replace these with your actual Supabase project credentials
// In a real project, use process.env.REACT_APP_SUPABASE_URL, etc.
const supabaseUrl = process.env.SUPABASE_URL || 'https://xjiezmvcacgizcwdnbkj.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'sb_publishable__1F6-tabhYC8VKQIZo0SqQ_nysWUaTr';

export const supabase = createClient(supabaseUrl, supabaseKey);