import assert from 'assert';

const BASE_URL = 'http://localhost:5000/api';

async function runEndToEndFlow() {
  console.log('🚀 Running Full-Stack End-to-End Verification Flow...\n');

  const timestamp = Date.now();
  const testEmail = `sneha_${timestamp}@hostel.edu`;
  const testRoom = `C-205`;

  // 1. REGISTER
  console.log('Step 1: Testing User Registration...');
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Sneha Kapur',
      phone: '9876543210',
      email: testEmail,
      roomNumber: testRoom,
      password: 'password123'
    })
  });
  const regData = await regRes.json();
  assert.strictEqual(regRes.status, 201, `Register failed: ${JSON.stringify(regData)}`);
  assert(regData.token, 'Token must be returned on register');
  assert.strictEqual(regData.user.tokens, 3, 'New student starts with 3 tokens');
  assert.strictEqual(regData.user.role, 'student');
  console.log('✅ Step 1: Registration successful. Token and starter tokens verified.');

  // 2. LOGIN (using Room Number identifier)
  console.log('Step 2: Testing Login using Room Number identifier...');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: testRoom,
      password: 'password123'
    })
  });
  const loginData = await loginRes.json();
  assert.strictEqual(loginRes.status, 200, `Login failed: ${JSON.stringify(loginData)}`);
  assert(loginData.token);
  const userToken = loginData.token;
  console.log('✅ Step 2: Login via Room Number succeeded for', loginData.user.name);

  // 3. BOOK A TIME SLOT
  console.log('Step 3: Testing Slot Booking on M2 (17:00 - 17:45 Normal Wash)...');
  const today = new Date().toISOString().split('T')[0];
  const bookRes = await fetch(`${BASE_URL}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${userToken}`
    },
    body: JSON.stringify({
      machineId: 'M2',
      washType: 'normal',
      date: today,
      startTime: '17:00'
    })
  });
  const bookData = await bookRes.json();
  assert.strictEqual(bookRes.status, 201, `Booking failed: ${JSON.stringify(bookData)}`);
  assert.strictEqual(bookData.booking.endTime, '17:45', 'Server must calculate 17:00 + 45min = 17:45');
  assert.strictEqual(bookData.booking.paidAmount, 20, 'Normal wash price must be ₹20');
  const bookingId = bookData.booking.id;
  console.log('✅ Step 3: Slot booked successfully. End time and price correctly calculated by server.');

  // 4. OVERLAPPING BOOKING ATTEMPT (Should return 409 Conflict)
  console.log('Step 4: Attempting overlapping booking (17:30 - 18:00 on M2)...');
  const overlapRes = await fetch(`${BASE_URL}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${userToken}`
    },
    body: JSON.stringify({
      machineId: 'M2',
      washType: 'quick',
      date: today,
      startTime: '17:30'
    })
  });
  const overlapData = await overlapRes.json();
  assert.strictEqual(overlapRes.status, 409, `Expected 409 Conflict, got ${overlapRes.status}`);
  assert(overlapData.message.includes('Slot Conflict!'), 'Error message must specify Slot Conflict');
  console.log('✅ Step 4: Overlapping booking correctly rejected with 409 Conflict:', overlapData.message);

  // 5. CANCEL BOOKING
  console.log('Step 5: Cancelling the booking...');
  const cancelRes = await fetch(`${BASE_URL}/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${userToken}` }
  });
  const cancelData = await cancelRes.json();
  assert.strictEqual(cancelRes.status, 200);
  assert.strictEqual(cancelData.booking.status, 'cancelled');
  console.log('✅ Step 5: Booking cancelled successfully.');

  // 6. RAISE AN ISSUE
  console.log('Step 6: Raising an issue ticket on Machine M4...');
  const issueRes = await fetch(`${BASE_URL}/issues`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${userToken}`
    },
    body: JSON.stringify({
      machineId: 'M4',
      category: 'Clothes Left Behind',
      title: 'Finished clothes sitting idle in M4 for 50 minutes',
      description: 'The spin ended at 4 PM, bucket is full and waiting. Please clear.',
      urgency: 'medium'
    })
  });
  const issueData = await issueRes.json();
  assert.strictEqual(issueRes.status, 201);
  const issueId = issueData.id;
  console.log('✅ Step 6: Grievance raised successfully. Ticket ID:', issueId);

  // 7. LOGIN AS WARDEN (Admin)
  console.log('Step 7: Logging in as Warden Ramanathan...');
  const wardenLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'warden@hostel.edu',
      password: 'admin123'
    })
  });
  const wardenData = await wardenLoginRes.json();
  assert.strictEqual(wardenLoginRes.status, 200);
  assert.strictEqual(wardenData.user.role, 'admin');
  const wardenToken = wardenData.token;
  console.log('✅ Step 7: Warden authenticated.');

  // 8. UPDATE ISSUE STATUS
  console.log('Step 8: Warden updating issue ticket status...');
  const updateIssueRes = await fetch(`${BASE_URL}/issues/${issueId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${wardenToken}`
    },
    body: JSON.stringify({
      status: 'Resolved',
      adminNote: 'Clothes moved to lost & found shelf by assistant warden.'
    })
  });
  const updatedIssueData = await updateIssueRes.json();
  assert.strictEqual(updateIssueRes.status, 200);
  assert.strictEqual(updatedIssueData.status, 'Resolved');
  console.log('✅ Step 8: Issue updated to Resolved with Warden note.');

  // 9. TOGGLE MACHINE STATUS
  console.log('Step 9: Warden toggling Machine M4 status...');
  const toggleRes = await fetch(`${BASE_URL}/machines/M4`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${wardenToken}`
    },
    body: JSON.stringify({
      status: 'active',
      issueNote: 'Cleaned and ready for use.'
    })
  });
  const toggledData = await toggleRes.json();
  assert.strictEqual(toggleRes.status, 200);
  assert.strictEqual(toggledData.status, 'active');
  console.log('✅ Step 9: Machine M4 status set to active.');

  // 10. PUBLISH A NOTICE
  console.log('Step 10: Warden publishing a new hostel notice...');
  const noticeRes = await fetch(`${BASE_URL}/notices`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${wardenToken}`
    },
    body: JSON.stringify({
      title: 'Water Supply Maintenance – Monday 2 PM',
      message: 'Laundry room will remain closed between 2 PM and 4 PM tomorrow for overhead tank cleaning.',
      priority: 'high',
      badge: 'WATER TANK'
    })
  });
  const noticeData = await noticeRes.json();
  assert.strictEqual(noticeRes.status, 201);
  const noticeId = noticeData.id;
  console.log('✅ Step 10: Notice published to board. ID:', noticeId);

  // 11. DELETE NOTICE
  console.log('Step 11: Deleting test notice...');
  const delNoticeRes = await fetch(`${BASE_URL}/notices/${noticeId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${wardenToken}` }
  });
  assert.strictEqual(delNoticeRes.status, 200);
  console.log('✅ Step 11: Notice deleted cleanly.');

  console.log('\n🌟 ALL END-TO-END FLOWS VERIFIED SUCCESSFULLY WITH 100% PASS RATE!');
}

runEndToEndFlow().catch((err) => {
  console.error('❌ Flow verification failed:', err);
  process.exit(1);
});
