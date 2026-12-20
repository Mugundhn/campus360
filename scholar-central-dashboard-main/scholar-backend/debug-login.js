const express = require('express');
const cors = require('cors');
const { User } = require('./src/models');
const { generateToken } = require('./src/config/jwt');
const { sequelize } = require('./src/config/database');

const app = express();

// Enable CORS for all origins during debugging
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());

// Debug middleware to log all requests
app.use((req, res, next) => {
  console.log(`\n🔍 ${new Date().toISOString()} - ${req.method} ${req.url}`);
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  console.log('Body:', JSON.stringify(req.body, null, 2));
  next();
});

// Simple login endpoint for debugging
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('\n🚀 Login attempt received');
    const { email, password } = req.body;
    
    console.log('Email:', email);
    console.log('Password length:', password ? password.length : 'undefined');
    
    if (!email || !password) {
      console.log('❌ Missing email or password');
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }
    
    // Find user
    const user = await User.findOne({ where: { email } });
    console.log('User found:', user ? 'YES' : 'NO');
    
    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    
    console.log('User active:', user.isActive);
    if (!user.isActive) {
      console.log('❌ User inactive');
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }
    
    // Check password
    const isValidPassword = await user.comparePassword(password);
    console.log('Password valid:', isValidPassword);
    
    if (!isValidPassword) {
      console.log('❌ Invalid password');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    
    // Generate token
    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    console.log('✅ Login successful');
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.getPublicProfile(),
        token
      }
    });
    
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Debug server running' });
});

const PORT = 5001;

async function startDebugServer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');
    
    app.listen(PORT, () => {
      console.log(`\n🔧 Debug server running on http://localhost:${PORT}`);
      console.log('📝 All requests will be logged');
      console.log('🌐 CORS enabled for all origins');
      console.log('\nTest with:');
      console.log(`curl -X POST http://localhost:${PORT}/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"admin123"}'`);
    });
  } catch (error) {
    console.error('❌ Failed to start debug server:', error);
  }
}

startDebugServer();