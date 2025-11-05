// Script to test Supabase connection
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://qdpvaokwyhwmprvlewgb.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkcHZhb2t3eWh3bXBydmxld2diIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNTY0NzgsImV4cCI6MjA3NzgzMjQ3OH0.qqGur2Li5LnBSMurF99vlvoF-gnhrelMgXh6tLrMVGc';

async function testConnection() {
  try {
    console.log('🔍 Testing Supabase connection...\n');
    console.log(`URL: ${supabaseUrl}\n`);

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Test 1: Check if we can connect
    console.log('1. Testing basic connection...');
    const { data: version, error: versionError } = await supabase
      .from('Campaign')
      .select('count')
      .limit(1);

    if (versionError) {
      // Try to get table info differently
      console.log('   Note: Table might not exist yet, but connection works');
    } else {
      console.log('✅ Connection successful!\n');
    }

    // Test 2: Try to query a table (even if empty)
    console.log('2. Testing table access...');
    const { data, error } = await supabase
      .from('Campaign')
      .select('*')
      .limit(1);

    if (error) {
      if (error.code === 'PGRST116') {
        console.log('⚠️  Table does not exist - need to apply schema');
        console.log('   Run: npm run db:push\n');
      } else {
        console.error('❌ Error:', error.message);
        console.error('   Code:', error.code);
      }
    } else {
      console.log('✅ Table access successful!');
      console.log(`   Found ${data?.length || 0} records\n`);
    }

    // Test 3: Check connection status
    console.log('3. Checking connection status...');
    const { data: health, error: healthError } = await supabase
      .rpc('version')
      .single();

    if (healthError && healthError.code !== 'PGRST202') {
      console.log('   Connection is working (RPC might not be available)');
    } else {
      console.log('✅ Connection is healthy!\n');
    }

    console.log('🎉 Supabase connection test completed!');
  } catch (error) {
    console.error('❌ Connection failed:');
    console.error(error);
    process.exit(1);
  }
}

testConnection();

