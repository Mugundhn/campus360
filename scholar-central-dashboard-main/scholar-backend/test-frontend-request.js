const axios = require('axios');

async function testFrontendRequest() {
  try {
    console.log('🧪 Testing frontend-style login request...\n');
    
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@example.com',
      password: 'admin123'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:3000'
      },
      timeout: 10000
    });
    
    console.log('✅ Request successful!');
    console.log('Status:', response.status);
    console.log('Response:', response.data);
    
    if (response.data.success) {
      console.log('\n✅ Login successful!');
      console.log('User:', response.data.data.user.name);
      console.log('Role:', response.data.data.user.role);
    } else {
      console.log('\n❌ Login failed:', response.data.message);
    }
    
  } catch (error) {
    console.error('❌ Request failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else if (error.request) {
      console.error('No response received:', error.message);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testFrontendRequest();