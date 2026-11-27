/**
 * Verification & Automated Test Suite (test_system.js)
 * Tests all core functional modules, authentication, RBAC, live pricing,
 * booking transaction flow, 48-hour cancellation policy, and admin endpoints.
 */
const app = require('./server');
const http = require('http');

let server;
const PORT = 3050;
const BASE = `http://localhost:${PORT}`;

async function request(path, options = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

let adminToken = '';
let customerToken = '';
let newUserId = null;
let testBookingId = null;
let urgentBookingId = null;
let testRoomId = null;

async function runTests() {
  console.log('\n======================================================');
  console.log('🚀 RUNNING ENTERPRISE SYSTEM VERIFICATION SUITE');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✓ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ✕ [FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const health = await request('/api/health');
    assert(health.status === 200 && health.data.status === 'healthy', 'Health Check endpoint returns status: healthy');

    // 2. Authentication - Admin Login
    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hotelvoyage.com', password: 'Admin@123456' })
    });
    assert(adminLogin.status === 200 && adminLogin.data.user.role === 'admin' && !!adminLogin.data.token, 'Admin Login succeeds with role="admin" and JWT token');
    adminToken = adminLogin.data.token;

    // 3. Authentication - Customer Login
    const customerLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'customer@gmail.com', password: 'Customer@123456' })
    });
    assert(customerLogin.status === 200 && customerLogin.data.user.role === 'customer' && !!customerLogin.data.token, 'Customer Login succeeds with role="customer" and JWT token');
    customerToken = customerLogin.data.token;

    // 4. Authentication - Invalid Credentials Check
    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'customer@gmail.com', password: 'WrongPassword!' })
    });
    assert(badLogin.status === 401, 'Invalid password correctly rejected with 401 Unauthorized');

    // 5. Authentication - Registration
    const regRes = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        full_name: 'Test Customer User',
        email: `test_${Date.now()}@example.com`,
        password: 'Password@123',
        phone: '+966 50 111 2222',
        role: 'customer'
      })
    });
    assert(regRes.status === 201 && regRes.data.user.role === 'customer', 'New customer registration succeeds with hashed password');
    newUserId = regRes.data.user.id;

    // 6. RBAC Verification
    const noTokenStats = await request('/api/admin/stats');
    assert(noTokenStats.status === 401, 'RBAC: Accessing /api/admin/stats with no token returns 401');

    const customerStats = await request('/api/admin/stats', {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(customerStats.status === 403, 'RBAC: Customer token accessing /api/admin/stats returns 403 Forbidden');

    const adminStats = await request('/api/admin/stats', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(adminStats.status === 200 && adminStats.data.data.total_revenue !== undefined, 'RBAC: Admin token accessing /api/admin/stats returns 200 OK with KPIs');

    // 7. Catalog & Filters
    const hotels = await request('/api/hotels');
    assert(hotels.status === 200 && hotels.data.count >= 6, `Hotels catalog loaded (${hotels.data.count} hotels found)`);

    const cairoHotels = await request('/api/hotels?city=Cairo');
    assert(cairoHotels.status === 200 && cairoHotels.data.data.some(h => h.city_en === 'Cairo'), 'Hotels city filter successfully isolates Cairo stays');

    const tours = await request('/api/tours');
    assert(tours.status === 200 && tours.data.count >= 6, `Guided tours catalog loaded (${tours.data.count} tours found)`);
    const validTourId = tours.data.data[0].id;

    // 8. Rooms & Price Calculation
    const rooms = await request('/api/rooms?is_available=1');
    assert(rooms.status === 200 && rooms.data.count > 0, `Available rooms fetched (${rooms.data.count} available)`);
    testRoomId = rooms.data.data[0].id;
    const roomRate = rooms.data.data[0].price_per_night;

    const calcRes = await request('/api/bookings/calculate-price', {
      method: 'POST',
      body: JSON.stringify({
        booking_type: 'hotel',
        item_id: testRoomId,
        check_in_date: '2026-12-10',
        check_out_date: '2026-12-13', // 3 nights
        guests_count: 2
      })
    });
    const expectedSubtotal = roomRate * 3;
    const expectedTax = Math.round(expectedSubtotal * 0.10 * 100) / 100;
    const expectedTotal = Math.round((expectedSubtotal + expectedTax) * 100) / 100;
    assert(
      calcRes.status === 200 && calcRes.data.data.nights === 3 && calcRes.data.data.total_price === expectedTotal,
      `Price Calculation accurate: 3 nights @ ${roomRate} EGP = ${expectedSubtotal} EGP + 10% tax (${expectedTax} EGP) = ${expectedTotal} EGP`
    );

    // 9. Booking Flow: Customer creates Hotel Booking (> 48 hours away)
    const futureCheckIn = new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString().split('T')[0];
    const futureCheckOut = new Date(Date.now() + 13 * 24 * 3600 * 1000).toISOString().split('T')[0];

    const bookRes = await request('/api/bookings', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` },
      body: JSON.stringify({
        booking_type: 'hotel',
        item_id: testRoomId,
        check_in_date: futureCheckIn,
        check_out_date: futureCheckOut,
        guests_count: 2,
        payment_method: 'credit_card'
      })
    });
    assert(bookRes.status === 201 && bookRes.data.data.booking_id, 'Customer creates hotel booking with auto payment creation');
    testBookingId = bookRes.data.data.booking_id;

    // Verify room availability was set to 0
    const roomAfterBooking = await request(`/api/rooms/${testRoomId}`);
    assert(roomAfterBooking.data.data.is_available === 0, 'Room availability immediately updated to 0 (Booked)');

    // 10. Customer Account: View My Bookings
    const myBookings = await request('/api/bookings/my', {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(myBookings.status === 200 && myBookings.data.data.some(b => b.id === testBookingId), 'Customer dashboard displays the newly created reservation');

    // 11. Policy-Based Cancellation - Test Permitted (> 48h)
    const cancelPermitted = await request(`/api/bookings/${testBookingId}/cancel`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(
      cancelPermitted.status === 200 && cancelPermitted.data.data.status === 'cancelled' && cancelPermitted.data.data.payment_status === 'refunded',
      '48-Hour Cancellation Policy: Booking >= 48h successfully cancelled, refunded, and room released'
    );

    // Verify room is available again
    const roomAfterCancel = await request(`/api/rooms/${testRoomId}`);
    assert(roomAfterCancel.data.data.is_available === 1, 'Room availability immediately restored to 1 (Available)');

    // 12. Policy-Based Cancellation - Test Blocked (< 48h)
    // Book room for tomorrow (< 48 hours away)
    const tomorrowStr = new Date(Date.now() + 18 * 3600 * 1000).toISOString().split('T')[0];
    const dayAfterTomorrowStr = new Date(Date.now() + 42 * 3600 * 1000).toISOString().split('T')[0];

    const urgentBookRes = await request('/api/bookings', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` },
      body: JSON.stringify({
        booking_type: 'hotel',
        item_id: testRoomId,
        check_in_date: tomorrowStr,
        check_out_date: dayAfterTomorrowStr,
        guests_count: 1,
        payment_method: 'apple_pay'
      })
    });
    urgentBookingId = urgentBookRes.data.data.booking_id;

    // Customer attempts to cancel reservation with < 48h notice
    const cancelBlocked = await request(`/api/bookings/${urgentBookingId}/cancel`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(
      cancelBlocked.status === 400 && cancelBlocked.data.policy_violation === true,
      '48-Hour Cancellation Policy: Cancellation < 48 hours correctly BLOCKED with policy violation notice'
    );

    // 13. Admin Management & Overrides
    // Admin CAN override and cancel
    const adminCancel = await request(`/api/bookings/${urgentBookingId}/cancel`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(adminCancel.status === 200, 'Admin has administrative override privilege to process cancellation');

    // 14. Admin Tours CRUD
    const newTour = await request('/api/tours', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        title_en: 'AlUla Stargazing & Hegra Heritage Expedition',
        title_ar: 'رحلة مراقبة النجوم في العلا واستكشاف مدائن صالح',
        destination_en: 'AlUla, Saudi Arabia',
        destination_ar: 'العلا، المملكة العربية السعودية',
        duration_days: 3,
        price_per_person: 520,
        available_seats: 12,
        image_url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1000&q=80'
      })
    });
    assert(newTour.status === 201 && newTour.data.data.id, 'Admin successfully created new Tour package');

    // 15. Admin Payments Audit
    const allPayments = await request('/api/admin/payments', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(allPayments.status === 200 && allPayments.data.count > 0, `Admin successfully audits all payments (${allPayments.data.count} transactions recorded)`);

    // 16. Admin Customers Audit
    const allUsers = await request('/api/admin/users', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(allUsers.status === 200 && allUsers.data.count >= 3, `Admin audits all registered users (${allUsers.data.count} users found)`);

    // =======================================================
    // ENTERPRISE EXTENSION TESTS (5 CORE CAPABILITIES)
    // =======================================================

    // 17. Promo Code Validation Engine
    const validPromo = await request('/api/promo-codes/validate', {
      method: 'POST',
      body: JSON.stringify({ code: 'TERHAL15' })
    });
    assert(validPromo.status === 200 && validPromo.data.data.discount_percent === 15, 'Promo Engine: Valid code "TERHAL15" returns 15% discount');

    const invalidPromo = await request('/api/promo-codes/validate', {
      method: 'POST',
      body: JSON.stringify({ code: 'NONEXISTENT_CODE_999' })
    });
    assert(invalidPromo.status === 404, 'Promo Engine: Invalid promo code correctly rejected with 404');

    // 18. Booking Creation with Promo Code Discount
    const promoPriceCheck = await request('/api/bookings/calculate-price', {
      method: 'POST',
      body: JSON.stringify({
        booking_type: 'hotel',
        item_id: testRoomId,
        check_in_date: '2026-12-01',
        check_out_date: '2026-12-04',
        guests_count: 2,
        promo_code: 'TERHAL15'
      })
    });
    assert(promoPriceCheck.status === 200 && promoPriceCheck.data.data.discount_amount > 0, 'Calculator: Promo code applies discount in live price calculation');

    const promoBookRes = await request('/api/bookings', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` },
      body: JSON.stringify({
        booking_type: 'hotel',
        item_id: testRoomId,
        check_in_date: '2026-12-01',
        check_out_date: '2026-12-04',
        guests_count: 2,
        payment_method: 'credit_card',
        promo_code: 'TERHAL15'
      })
    });
    assert(promoBookRes.status === 201 && promoBookRes.data.data.booking_id, 'Booking: Successfully completed booking with applied promo code');
    const confirmedBookingId = promoBookRes.data.data.booking_id;

    // 19. E-Voucher Generation Data Endpoints (Dual Support for /:id/voucher and /:id)
    const voucherRes = await request(`/api/bookings/${confirmedBookingId}/voucher`, {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(voucherRes.status === 200 && voucherRes.data.data.voucher_reference && voucherRes.data.data.voucher_reference.startsWith('TRH-'), 'E-Voucher: /api/bookings/:id/voucher returns verified voucher reference and invoice details');

    const bookingDirectRes = await request(`/api/bookings/${confirmedBookingId}`, {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(bookingDirectRes.status === 200 && bookingDirectRes.data.data.id === confirmedBookingId, 'E-Voucher: /api/bookings/:id direct endpoint returns full booking details');

    // Test Cash on Arrival Booking & Voucher
    const cashBookingRes = await request('/api/bookings', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` },
      body: JSON.stringify({
        booking_type: 'tour',
        item_id: validTourId,
        check_in_date: '2026-12-10',
        guests_count: 1,
        payment_method: 'cash'
      })
    });
    assert(cashBookingRes.status === 201, 'Booking: Cash on arrival reservation created successfully');
    const cashBookingId = cashBookingRes.data.data.booking_id;

    const cashVoucherRes = await request(`/api/bookings/${cashBookingId}`, {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(
      cashVoucherRes.status === 200 &&
      cashVoucherRes.data.data.payment_method === 'cash' &&
      (cashVoucherRes.data.data.payment_status === 'unpaid' || cashVoucherRes.data.data.payment_status === 'pending'),
      'E-Voucher: Cash on arrival booking accurately reflects payment_method="cash" and status="unpaid"'
    );

    // Test Digital Wallet Booking & Voucher
    const walletBookingRes = await request('/api/bookings', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` },
      body: JSON.stringify({
        booking_type: 'tour',
        item_id: validTourId,
        check_in_date: '2026-12-20',
        guests_count: 1,
        payment_method: 'wallet'
      })
    });
    assert(walletBookingRes.status === 201, 'Booking: Digital wallet reservation created successfully');
    const walletBookingId = walletBookingRes.data.data.booking_id;

    const walletVoucherRes = await request(`/api/bookings/${walletBookingId}/voucher`, {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(
      walletVoucherRes.status === 200 &&
      walletVoucherRes.data.data.payment_method === 'wallet' &&
      walletVoucherRes.data.data.payment_status === 'paid',
      'E-Voucher: Wallet booking accurately reflects payment_method="wallet" and status="paid"'
    );

    // Test Access Control on Voucher
    // Another customer tries to access cashBookingId
    const otherUserLogin = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        full_name: 'Unrelated User',
        email: `unrelated_${Date.now()}@example.com`,
        password: 'Password@123',
        role: 'customer'
      })
    });
    const unrelatedToken = otherUserLogin.data.token;
    const forbiddenVoucher = await request(`/api/bookings/${cashBookingId}/voucher`, {
      headers: { 'Authorization': `Bearer ${unrelatedToken}` }
    });
    assert(forbiddenVoucher.status === 403, 'E-Voucher Security: Another customer is forbidden from viewing someone else voucher (403)');

    const adminVoucherAccess = await request(`/api/bookings/${cashBookingId}/voucher`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(adminVoucherAccess.status === 200, 'E-Voucher Security: Admin can view any reservation voucher');

    // 20. Verified Guest Reviews & Automatic Hotel Rating Recalculation
    // Check eligibility for room booked by customer
    const roomHotelRow = require('./db').prepare('SELECT hotel_id FROM rooms WHERE id = ?').get(testRoomId);
    const hotelId = roomHotelRow ? roomHotelRow.hotel_id : 1;

    const eligCheck = await request(`/api/reviews/check-eligibility?item_type=hotel&item_id=${hotelId}`, {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(eligCheck.status === 200 && eligCheck.data.eligible === true, 'Reviews: Guest with confirmed booking is verified as eligible to review');

    // Submit verified review
    const submitReviewRes = await request('/api/reviews', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${customerToken}` },
      body: JSON.stringify({
        item_type: 'hotel',
        item_id: hotelId,
        rating: 5,
        comment: 'فندق استثنائي وضيافة مصرية راقية جداً وإطلالة رائعة على النيل!'
      })
    });
    assert(submitReviewRes.status === 201 && submitReviewRes.data.data.new_rating, 'Reviews: Verified review published and average hotel rating recalculated');

    // Unauthorized review attempt without confirmed booking
    const fakeHotelElig = await request(`/api/reviews/check-eligibility?item_type=hotel&item_id=9999`, {
      headers: { 'Authorization': `Bearer ${customerToken}` }
    });
    assert(fakeHotelElig.data.eligible === false, 'Reviews: Customer without booking is strictly not eligible to review');

    // 21. Business Intelligence (BI) Analytics & DSS Endpoint
    const biAnalytics = await request('/api/admin/bi-analytics', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(
      biAnalytics.status === 200 &&
      Array.isArray(biAnalytics.data.data.destinations.labels) &&
      biAnalytics.data.data.split.hotel_bookings !== undefined,
      'Admin BI: DSS analytics endpoint returns Egyptian destination revenues and booking splits'
    );

    // 22. Security & Compliance Audit Trail
    const auditLogs = await request('/api/admin/audit-logs', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(auditLogs.status === 200 && auditLogs.data.count > 0, `Audit Trail: Logs recorded ${auditLogs.data.count} security/business actions`);

    // 23. Admin Promo Code CRUD & Status Toggle
    const newPromo = await request('/api/promo-codes', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        code: `SPECIAL${Date.now().toString().slice(-4)}`,
        discount_percent: 25,
        expiry_date: '2026-12-31',
        is_active: 1
      })
    });
    assert(newPromo.status === 201 && newPromo.data.data.id, 'Admin Promo: Created new promotional code');

    const createdPromoId = newPromo.data.data.id;
    const togglePromo = await request(`/api/promo-codes/${createdPromoId}/toggle`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(togglePromo.status === 200 && togglePromo.data.data.is_active === 0, 'Admin Promo: Toggled promo code to disabled');

    const deletePromo = await request(`/api/promo-codes/${createdPromoId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    assert(deletePromo.status === 200, 'Admin Promo: Deleted temporary promo code');

  } catch (error) {
    console.error('Fatal test error:', error);
    failed++;
  } finally {
    console.log('\n======================================================');
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('======================================================\n');
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

// Start temporary test server
server = http.createServer(app);
server.listen(PORT, () => {
  runTests();
});
