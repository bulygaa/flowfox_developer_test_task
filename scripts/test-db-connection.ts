// Script to test database connection
import { prisma } from '../lib/prisma';

async function testConnection() {
  try {
    console.log('🔍 Testing database connection...\n');

    // Test 1: Simple query
    console.log('1. Testing basic connection...');
    await prisma.$connect();
    console.log('✅ Database connection successful!\n');

    // Test 2: Check if tables exist
    console.log('2. Checking database schema...');
    const campaigns = await prisma.campaign.findMany({ take: 1 });
    console.log('✅ Campaign table exists\n');

    const headlines = await prisma.headline.findMany({ take: 1 });
    console.log('✅ Headline table exists\n');

    const images = await prisma.image.findMany({ take: 1 });
    console.log('✅ Image table exists\n');

    const creatives = await prisma.creative.findMany({ take: 1 });
    console.log('✅ Creative table exists\n');

    // Test 3: Count records
    console.log('3. Counting records...');
    const campaignCount = await prisma.campaign.count();
    const headlineCount = await prisma.headline.count();
    const imageCount = await prisma.image.count();
    const creativeCount = await prisma.creative.count();

    console.log(`   Campaigns: ${campaignCount}`);
    console.log(`   Headlines: ${headlineCount}`);
    console.log(`   Images: ${imageCount}`);
    console.log(`   Creatives: ${creativeCount}\n`);

    // Test 4: Test write operation (optional)
    console.log('4. Testing write operation...');
    const testCampaign = await prisma.campaign.create({
      data: {
        name: 'Test Campaign',
        industry: 'Testing',
        audience: 'Developers',
        tone: 'professional',
      },
    });
    console.log('✅ Write operation successful!');
    console.log(`   Created test campaign: ${testCampaign.id}\n`);

    // Cleanup
    await prisma.campaign.delete({
      where: { id: testCampaign.id },
    });
    console.log('✅ Test campaign deleted\n');

    console.log('🎉 All tests passed! Database is working correctly.');
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();

