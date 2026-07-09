const axios = require('axios');

async function run() {
  try {
    // Login
    console.log('Logging in...');
    const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'trainer@tims.com',
      password: 'password123'
    });
    
    const token = loginRes.data.token;
    const user = loginRes.data.user;
    console.log('Login successful. User:', JSON.stringify(user, null, 2));

    const trainerProfileId = user.trainerProfileId;
    const userId = user.id;

    // Call batches/trainer/:trainerId with trainerProfileId
    console.log('Fetching batches with trainerProfileId:', trainerProfileId);
    const res1 = await axios.get(`http://localhost:5000/api/v1/batches/trainer/${trainerProfileId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Response with trainerProfileId:', res1.data.data.length, 'batches');

    // Call batches/trainer/:trainerId with userId
    console.log('Fetching batches with userId:', userId);
    const res2 = await axios.get(`http://localhost:5000/api/v1/batches/trainer/${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Response with userId:', res2.data.data.length, 'batches');

  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

run();
