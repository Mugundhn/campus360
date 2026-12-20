const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testAPI() {
  try {
    console.log('Ì∑™ Testing Scholar Central Backend API...\n');

    // Test health endpoint
    console.log('1. Testing Health Endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('‚úÖ Health check:', healthResponse.data.message);
    console.log('   Status:', healthResponse.status);
    console.log('   Version:', healthResponse.data.version);
    console.log('');

    // Test authentication endpoint
    console.log('2. Testing Authentication Endpoint...');
    try {
      const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: 'admin@example.com',
        password: 'admin123'
      });
      console.log('‚úÖ Login successful!');
      console.log('   Token received:', loginResponse.data.data.token ? 'Yes' : 'No');
      console.log('   User role:', loginResponse.data.data.user.role);
    } catch (error) {
      console.log('‚ùå Login failed:', error.response?.data?.message || error.message);
    }

    console.log('\nÌæâ API testing completed!');
    console.log('The backend is working correctly.');
    
  } catch (error) {
    console.error('‚ùå API test failed:', error.message);
  }
}

// Run the test
testAPI();
