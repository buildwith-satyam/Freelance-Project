// Supabase Configuration
const SUPABASE_URL = 'https://hgqwkxwrisovqacfyxcx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhncXdreHdyaXNvdnFhY2Z5eGN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3NDQwNjYsImV4cCI6MjA3NTMyMDA2Nn0.9TLtFW4pZ4a8SnNB_oqM7mm8zjP7jz6LK967W_40Q3g';

// Initialize Supabase client
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper function to check if user is authenticated
async function isAuthenticated() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    return session !== null;
}

// Helper function to get current user
async function getCurrentUser() {
    const { data: { user } } = await supabaseClient.auth.getUser();
    return user;
}

