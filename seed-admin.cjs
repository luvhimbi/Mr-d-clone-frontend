/**
 * Admin Creation Script
 *
 * This script sends a direct API request to the backend to create an ADMIN user.
 * 
 * Usage:
 * 1. Make sure your local backend (Spring Boot) is running on http://localhost:8080.
 * 2. Run this script using Node.js:
 *    node seed-admin.js
 */

const http = require('http');

const adminPayload = JSON.stringify({
  email: "admin@mrd.local",
  password: "adminpassword",
  firstName: "Super",
  lastName: "Admin",
  phoneNumber: "0000000000",
  role: "ADMIN"
});

const options = {
  hostname: 'localhost',
  port: 8080,
  path: '/api/v1/auth/register', // Adjust if your auth endpoint path is different
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': adminPayload.length
  }
};

console.log('Attempting to create Admin user...');

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      console.log('✅ Admin user created successfully!');
      console.log('----------------------------------------------------');
      console.log('Login Email: admin@mrd.local');
      console.log('Login Password: adminpassword');
      console.log('----------------------------------------------------');
      console.log('Database Response:', data);
    } else {
      console.error(`❌ Failed to create Admin. Status Code: ${res.statusCode}`);
      console.error('Error Details:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed. Is your backend server running?');
  console.error(error.message);
});

req.write(adminPayload);
req.end();
