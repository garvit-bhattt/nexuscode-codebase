import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://oaarejdbaajimoupzlpu.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hYXJlamRiYWFqaW1vdXB6bHB1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTQ0MTY4NDMsImV4cCI6MjAzMDAxMjg0M30.6_V_N_S_B_P_S_B_P_S_B_P_S_B_P_S_B_P_S_B_P' // This is your public anon key

export const supabase = createClient(supabaseUrl, supabaseKey)
