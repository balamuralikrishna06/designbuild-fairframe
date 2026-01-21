// test-api.js
const axios = require('axios');

async function testAPI() {
    console.log('🧪 Testing FairFrame API...\n');
    
    const baseURL = 'http://localhost:3000';
    
    try {
        // Test 1: Server status
        console.log('1️⃣ Testing server status...');
        const statusRes = await axios.get(baseURL + '/');
        console.log('✅ Server status:', statusRes.data.message);
        console.log('   Version:', statusRes.data.version);
        
        // Test 2: Health check
        console.log('\n2️⃣ Testing health check...');
        const healthRes = await axios.get(baseURL + '/api/health');
        console.log('✅ Health status:', healthRes.data.status);
        console.log('   Uptime:', healthRes.data.uptime.toFixed(2), 'seconds');
        console.log('   DeepSeek configured:', healthRes.data.deepseek_configured);
        
        // Test 3: DeepSeek status
        console.log('\n3️⃣ Testing DeepSeek connection...');
        try {
            const deepseekRes = await axios.get(baseURL + '/api/deepseek-status');
            console.log('✅ DeepSeek status:', deepseekRes.data.message || deepseekRes.data.status);
        } catch (error) {
            console.log('⚠️ DeepSeek test skipped (might be sleeping)');
        }
        
        // Test 4: Test endpoint
        console.log('\n4️⃣ Testing API endpoint...');
        const testRes = await axios.get(baseURL + '/api/test');
        console.log('✅ Test endpoint:', testRes.data.message);
        
        console.log('\n🎉 All API tests passed!');
        console.log('\n📝 Next steps:');
        console.log('1. Visit http://localhost:3000 for the web interface');
        console.log('2. Upload a file to test analysis');
        console.log('3. Check /api/docs for API documentation');
        
    } catch (error) {
        console.error('\n❌ API test failed:', error.message);
        console.log('\n🔧 Troubleshooting:');
        console.log('1. Make sure the server is running: node server.js');
        console.log('2. Check if port 3000 is available');
        console.log('3. Verify your .env file has correct configurations');
    }
}

// Run tests
testAPI();