import assert from 'assert';

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('🧪 Starting API Verification Tests...\n');

  // 1. Health check
  const healthRes = await fetch(`${BASE_URL}/health`);
  const healthData = await healthRes.json();
  assert.strictEqual(healthRes.status, 200);
  console.log('✅ 1. Health check passed:', healthData.message);

  // 2. Login as student
  const studentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'aarav@hostel.edu', password: 'password123' })
  });
  const studentData = await studentLoginRes.json();
  assert.strictEqual(studentLoginRes.status, 200);
  assert(studentData.token, 'Token must be present');
  assert.strictEqual(studentData.user.email, 'aarav@hostel.edu');
  assert.strictEqual(studentData.user.passwordHash, undefined, 'passwordHash must never be exposed');
  const studentToken = studentData.token;
  console.log('✅ 2. Student login passed (Aarav Sharma)');

  // 3. Login as admin
  const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'warden@hostel.edu', password: 'admin123' })
  });
  const adminData = await adminLoginRes.json();
  assert.strictEqual(adminLoginRes.status, 200);
  assert.strictEqual(adminData.user.role, 'admin');
  const adminToken = adminData.token;
  console.log('✅ 3. Admin login passed (Warden Ramanathan)');

  // 4. Test /auth/me
  const meRes = await fetch(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  const meData = await meRes.json();
  assert.strictEqual(meRes.status, 200);
  assert.strictEqual(meData.user.roomNumber, 'C-105');
  console.log('✅ 4. /auth/me passed');

  // 5. Test GET /machines
  const machinesRes = await fetch(`${BASE_URL}/machines`);
  const machines = await machinesRes.json();
  assert.strictEqual(machinesRes.status, 200);
  assert.strictEqual(machines.length, 5);
  console.log(`✅ 5. GET /machines passed (${machines.length} machines retrieved)`);

  // 6. Test GET /notices
  const noticesRes = await fetch(`${BASE_URL}/notices`);
  const notices = await noticesRes.json();
  assert.strictEqual(noticesRes.status, 200);
  assert(notices.length >= 4);
  console.log(`✅ 6. GET /notices passed (${notices.length} notices retrieved)`);

  // 7. Test BOOKINGS: Create booking for upcoming slot on M1 (e.g. 15:00)
  const today = new Date().toISOString().split('T')[0];
  const bookRes = await fetch(`${BASE_URL}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      machineId: 'M1',
      washType: 'quick', // 30 min -> 15:00 to 15:30
      date: today,
      startTime: '15:00'
    })
  });
  const bookData = await bookRes.json();
  assert.strictEqual(bookRes.status, 201, `Failed to book: ${JSON.stringify(bookData)}`);
  assert.strictEqual(bookData.booking.endTime, '15:30');
  const createdBookingId = bookData.booking.id;
  console.log('✅ 7. POST /bookings valid slot passed (M1: 15:00 - 15:30)');

  // 8. Test OVERLAPPING BOOKING (15:15 - 16:00) -> MUST RETURN 409 CONFLICT!
  const overlapRes = await fetch(`${BASE_URL}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      machineId: 'M1',
      washType: 'normal', // 45 min -> 15:15 to 16:00
      date: today,
      startTime: '15:15'
    })
  });
  const overlapData = await overlapRes.json();
  assert.strictEqual(overlapRes.status, 409, `Expected 409 Conflict, got ${overlapRes.status}`);
  assert(overlapData.message.includes('Slot Conflict!'), 'Message should indicate slot conflict');
  console.log('✅ 8. Overlap conflict test passed (HTTP 409 returned with clear conflict message)');

  // 9. Test Cancel booking
  const cancelRes = await fetch(`${BASE_URL}/bookings/${createdBookingId}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  const cancelData = await cancelRes.json();
  assert.strictEqual(cancelRes.status, 200);
  assert.strictEqual(cancelData.booking.status, 'cancelled');
  console.log('✅ 9. PATCH /bookings/:id/cancel passed');

  // 10. Test Create Issue
  const issueRes = await fetch(`${BASE_URL}/issues`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      machineId: 'M2',
      category: 'Broken Drum / Motor Stuck',
      title: 'Machine 2 vibration test',
      description: 'Test issue report for server verification.',
      urgency: 'low'
    })
  });
  const issueData = await issueRes.json();
  assert.strictEqual(issueRes.status, 201);
  console.log('✅ 10. POST /issues passed');

  // 11. Test Admin Toggle Machine Status
  const toggleRes = await fetch(`${BASE_URL}/machines/M3`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      status: 'active',
      issueNote: 'Motor repaired by technician.'
    })
  });
  const toggleData = await toggleRes.json();
  assert.strictEqual(toggleRes.status, 200);
  assert.strictEqual(toggleData.status, 'active');
  console.log('✅ 11. PATCH /machines/:id (Admin) passed');

  console.log('\n🎉 ALL 11 API TESTS PASSED SUCCESSFULLY!');
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
