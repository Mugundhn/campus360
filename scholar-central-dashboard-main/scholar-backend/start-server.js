const { spawn } = require('child_process');
const path = require('path');

console.log('Ì∫Ä Starting Scholar Central Backend...\n');

// First, initialize the database
console.log('Ì≥ä Initializing database...');
const initProcess = spawn('node', ['start.js'], { stdio: 'inherit' });

initProcess.on('close', (code) => {
  if (code === 0) {
    console.log('\n‚úÖ Database initialized successfully!');
    console.log('Ìºê Starting server...\n');
    
    // Start the server
    const serverProcess = spawn('node', ['server.js'], { stdio: 'inherit' });
    
    serverProcess.on('close', (code) => {
      console.log(`\nÌªë Server stopped with code ${code}`);
    });
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\nÌªë Shutting down...');
      serverProcess.kill('SIGINT');
      process.exit(0);
    });
    
  } else {
    console.error('‚ùå Database initialization failed!');
    process.exit(1);
  }
});
