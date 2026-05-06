import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://oaarejdbaajimoupzlpu.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hYXJlamRiYWFqaW1vdXB6bHB1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwMDIzOTYsImV4cCI6MjA5MzU3ODM5Nn0.MXfGMwVX5nxJKsaKdW_ATiUTyGZxeWE-L1b3uPfD2go' // This is your public anon key

export const supabase = createClient(supabaseUrl, supabaseKey)
