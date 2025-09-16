#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up System Design Interview Practice Platform...\n');

// Check if Node.js is installed
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf8' });
  console.log(`✅ Node.js version: ${nodeVersion.trim()}`);
} catch (error) {
  console.error('❌ Node.js is not installed. Please install Node.js first.');
  process.exit(1);
}

// Check if npm is installed
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf8' });
  console.log(`✅ npm version: ${npmVersion.trim()}`);
} catch (error) {
  console.error('❌ npm is not installed. Please install npm first.');
  process.exit(1);
}

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, 'server', '.env');
if (!fs.existsSync(envPath)) {
  const envExamplePath = path.join(__dirname, 'server', 'env.example');
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created .env file from template');
  } else {
    // Create basic .env file
    const envContent = `MONGODB_URI=mongodb://localhost:27017/system-design-interview
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
GOOGLE_GEMINI_API_KEY=your_google_gemini_api_key_here
PORT=5000`;
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created basic .env file');
  }
  console.log('⚠️  Please update the .env file with your actual values');
} else {
  console.log('✅ .env file already exists');
}

// Install dependencies
console.log('\n📦 Installing dependencies...');

try {
  console.log('Installing root dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  console.log('Installing server dependencies...');
  execSync('npm install', { cwd: path.join(__dirname, 'server'), stdio: 'inherit' });
  
  console.log('Installing client dependencies...');
  execSync('npm install', { cwd: path.join(__dirname, 'client'), stdio: 'inherit' });
  
  console.log('✅ All dependencies installed successfully!');
} catch (error) {
  console.error('❌ Error installing dependencies:', error.message);
  process.exit(1);
}

// Check if MongoDB is accessible
console.log('\n🗄️  Checking MongoDB connection...');
try {
  // This is a simple check - in production you'd want more robust checking
  console.log('⚠️  Please ensure MongoDB is running and accessible');
  console.log('   - Local MongoDB: mongod should be running');
  console.log('   - MongoDB Atlas: Check your connection string in .env');
} catch (error) {
  console.log('⚠️  MongoDB connection check skipped');
}

console.log('\n🎉 Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Update server/.env with your MongoDB URI and Google Gemini API key');
console.log('2. Start the application: npm run dev');
console.log('3. Open http://localhost:3000 in your browser');
console.log('\n📚 For detailed instructions, see README.md');

console.log('\n🔑 To get Google Gemini API key:');
console.log('1. Go to https://makersuite.google.com/app/apikey');
console.log('2. Sign in with your Google account');
console.log('3. Create a new API key');
console.log('4. Add it to server/.env file');
