/**
 * Admin Dashboard Controller (admin.js)
 * Implements KPI widgets, Tab navigation, and complete CRUD operations
 * for Hotels, Rooms, Tours, Bookings, Payments, and Users.
 */

(function () {
  let activeTab = 'hotels';
  let hotelsCache = [];
  let roomsCache = [];
  let toursCache = [];
  let destRevenueChart = null;
  let bookingsSplitChart = null;

  // Check admin authorization immediately
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.Auth.requireAuth('admin')) return;

    setupTabs();
    loadKpiStats();
    loadBiAnalytics();
    loadTabContent('hotels');

    // Subscribe to i18n changes
    if (window.I18n) {
      window.I18n.onChange(() => {
        loadKpiStats();
        loadBiAnalytics();
        loadTabContent(activeTab);
      });
    }

    // Refresh BI Button
    const refreshBiBtn = document.getElementById('refreshBiBtn');
    if (refreshBiBtn) {
      refreshBiBtn.addEventListener('click', () => {
        loadKpiStats();
        loadBiAnalytics();
        window.showToast(window.I18n.t('success') || 'تم تحديث مؤشرات BI بنجاح', 'success');
      });
    }
  });

  function setupTabs() {
    document.querySelectorAll('.admin-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeTab = tab.getAttribute('data-tab');
        loadTabContent(activeTab);
      });
    });
  }

  // Hook to recreate icons whenever DOM updates in admin panel
  const originalLoadTabContent = loadTabContent;
  loadTabContent = async function(...args) {
    const res = await originalLoadTabContent.apply(this, args);
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    return res;
  };

  /**
   * Load real-time KPI Metrics
   */
  async function loadKpiStats() {
    try {
      const res = await window.API.get('/api/admin/stats');
      if (res.success && res.data) {
        const d = res.data;
        document.getElementById('kpiRevenue').textContent = window.formatPrice(parseFloat(d.total_revenue || 0));
        document.getElementById('kpiActiveBookings').textContent = d.active_bookings || 0;
        document.getElementById('kpiCustomers').textContent = d.total_customers || 0;
        document.getElementById('kpiAvailableRooms').textContent = `${d.available_rooms} / ${d.total_rooms}`;
      }
    } catch (err) {
      console.error('Failed to load KPI stats:', err);
    }
  }

  /**
   * Load Business Intelligence (BI) Analytics & DSS Charts
   */
  async function loadBiAnalytics() {
    if (typeof Chart === 'undefined') return;

    try {
      const res = await window.API.get('/api/admin/bi-analytics');
      if (!res.success || !res.data) return;

      const { destinations, split } = res.data;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const textColor = isDark ? '#E2E8F0' : '#475569';
      const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';

      // 1. Destination Revenue Bar Chart
      const destCanvas = document.getElementById('destinationRevenueChart');
      if (destCanvas) {
        if (destRevenueChart) {
          destRevenueChart.destroy();
        }

        destRevenueChart = new Chart(destCanvas, {
          type: 'bar',
          data: {
            labels: destinations.labels,
            datasets: [{
              label: window.I18n ? (window.I18n.get() === 'ar' ? 'الإيرادات المحققة (ج.م)' : 'Revenue (EGP)') : 'Revenue (EGP)',
              data: destinations.revenue,
              backgroundColor: [
                '#FF5A36', // Sunset Coral
                '#00A896', // Sea Teal
                '#FFB703', // Golden Amber
                '#02C39A', // Vibrant Emerald
                '#FF8C42', // Warm Orange
                '#3B82F6', // Royal Blue
                '#8B5CF6'  // Purple
              ],
              borderRadius: 6,
              borderWidth: 0
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => ` ${window.I18n && window.I18n.get() === 'ar' ? 'الإيرادات: ' : 'Revenue: '}${window.formatPrice(ctx.raw)}`
                }
              }
            },
            scales: {
              x: {
                ticks: { color: textColor, font: { family: 'Cairo, sans-serif', weight: '600' } },
                grid: { display: false }
              },
              y: {
                beginAtZero: true,
                ticks: {
                  color: textColor,
                  callback: (val) => window.formatPrice ? window.formatPrice(val) : `${val} EGP`
                },
                grid: { color: gridColor }
              }
            }
          }
        });
      }

      // 2. Bookings Split Doughnut Chart
      const splitCanvas = document.getElementById('bookingsSplitChart');
      if (splitCanvas) {
        if (bookingsSplitChart) {
          bookingsSplitChart.destroy();
        }

        bookingsSplitChart = new Chart(splitCanvas, {
          type: 'doughnut',
          data: {
            labels: ['حجوزات فنادق (Hotels)', 'رحلات سياحية (Tours)', 'حجوزات ملغاة (Cancelled)'],
            datasets: [{
              data: [
                split.hotel_bookings || 0,
                split.tour_bookings || 0,
                split.cancelled_count || 0
              ],
              backgroundColor: ['#FF5A36', '#00A896', '#EF4444'],
              hoverOffset: 6,
              borderWidth: 2,
              borderColor: isDark ? '#1C2541' : '#FFFFFF'
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: { color: textColor, font: { family: 'Cairo, sans-serif', weight: '600' } }
              },
              tooltip: {
                callbacks: {
                  label: (ctx) => ` ${ctx.label}: ${ctx.raw} حجز`
                }
              }
            },
            cutout: '65%'
          }
        });
      }
    } catch (err) {
      console.error('Failed to render BI analytics charts:', err);
    }
  }

  function loadTabContent(tab) {
    switch (tab) {
      case 'hotels':
        loadHotels();
        break;
      case 'rooms':
        loadRooms();
        break;
      case 'tours':
        loadTours();
        break;
      case 'bookings':
        loadBookings();
        break;
      case 'payments':
        loadPayments();
        break;
      case 'promos':
        loadPromoCodes();
        break;
      case 'audit':
        loadAuditLogs();
        break;
      case 'users':
        loadUsers();
        break;
    }
  }

  // ==========================================
  // 1. HOTELS CRUD
  // ==========================================
  async function loadHotels() {
    const container = document.getElementById('adminTabContent');
    const t = window.I18n.t;
    const getLoc = window.I18n.getLocalized;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">${t('loading')}</div>`;

    try {
      const res = await window.API.get('/api/hotels');
      hotelsCache = res.data || [];

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-weight: 700;">${t('admin_tab_hotels')} (${hotelsCache.length})</h3>
          <button id="addHotelBtn" class="btn btn-primary btn-sm">
            ${t('btn_add_hotel')}
          </button>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t('th_id')}</th>
                <th>${t('th_name')}</th>
                <th>${t('th_city')}</th>
                <th>${t('th_rating')}</th>
                <th>${t('th_rooms')}</th>
                <th>${t('th_actions')}</th>
              </tr>
            </thead>
            <tbody>
      `;

      if (hotelsCache.length === 0) {
        html += `<tr><td colspan="6" style="text-align: center; padding: 1.5rem;">No hotels found.</td></tr>`;
      } else {
        hotelsCache.forEach(h => {
          html += `
            <tr>
              <td>#${h.id}</td>
              <td>
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                  <img src="${h.image_url}" style="width: 44px; height: 44px; border-radius: 6px; object-fit: cover;" onerror="this.src='https://via.placeholder.com/44'" />
                  <div>
                    <div style="font-weight: 600;">${getLoc(h, 'name')}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${h.name_en} / ${h.name_ar}</div>
                  </div>
                </div>
              </td>
              <td>${getLoc(h, 'city')}</td>
              <td><i data-lucide="star" class="lucide-gold" style="width:0.95em;height:0.95em;fill:currentColor;"></i> ${h.rating}</td>
              <td>${h.available_rooms_count || 0} / ${h.total_rooms || 0}</td>
              <td>
                <div style="display: flex; gap: 0.35rem;">
                  <button class="btn btn-sm btn-secondary edit-hotel-btn" data-id="${h.id}">${t('action_edit')}</button>
                  <button class="btn btn-sm btn-danger delete-hotel-btn" data-id="${h.id}">${t('action_delete')}</button>
                </div>
              </td>
            </tr>
          `;
        });
      }

      html += `</tbody></table></div>`;
      container.innerHTML = html;

      // Event listeners
      document.getElementById('addHotelBtn').onclick = () => openHotelModal();
      document.querySelectorAll('.edit-hotel-btn').forEach(b => {
        b.onclick = () => openHotelModal(b.getAttribute('data-id'));
      });
      document.querySelectorAll('.delete-hotel-btn').forEach(b => {
        b.onclick = () => deleteHotel(b.getAttribute('data-id'));
      });
    } catch (err) {
      container.innerHTML = `<div style="color:var(--danger);">${err.message}</div>`;
    }
  }

  function openHotelModal(hotelId = null) {
    const isEdit = !!hotelId;
    const hotel = isEdit ? hotelsCache.find(h => h.id == hotelId) : null;
    const t = window.I18n.t;

    const modal = document.getElementById('genericAdminModal');
    const modalTitle = document.getElementById('genericModalTitle');
    const modalBody = document.getElementById('genericModalBody');

    modalTitle.textContent = isEdit ? `Edit Hotel: ${hotel.name_en}` : t('btn_add_hotel');

    modalBody.innerHTML = `
      <form id="hotelForm">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">Hotel Name (English) *</label>
            <input type="text" id="h_name_en" class="form-control" value="${hotel ? hotel.name_en : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Hotel Name (Arabic) *</label>
            <input type="text" id="h_name_ar" class="form-control" value="${hotel ? hotel.name_ar : ''}" required />
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">City (English) *</label>
            <input type="text" id="h_city_en" class="form-control" value="${hotel ? hotel.city_en : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label">City (Arabic) *</label>
            <input type="text" id="h_city_ar" class="form-control" value="${hotel ? hotel.city_ar : ''}" required />
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">Star Rating (1.0 - 5.0)</label>
            <input type="number" step="0.1" min="1" max="5" id="h_rating" class="form-control" value="${hotel ? hotel.rating : '4.8'}" />
          </div>
          <div class="form-group">
            <label class="form-label">Cover Image URL</label>
            <input type="url" id="h_image" class="form-control" value="${hotel ? hotel.image_url : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Description (English)</label>
          <textarea id="h_desc_en" class="form-control">${hotel ? hotel.description_en || '' : ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Description (Arabic)</label>
          <textarea id="h_desc_ar" class="form-control">${hotel ? hotel.description_ar || '' : ''}</textarea>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" class="btn btn-secondary modal-close-btn">${t('cancel_btn')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Create Hotel'}</button>
        </div>
      </form>
    `;

    modal.classList.add('show');

    modalBody.querySelector('.modal-close-btn').onclick = () => modal.classList.remove('show');

    document.getElementById('hotelForm').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        name_en: document.getElementById('h_name_en').value,
        name_ar: document.getElementById('h_name_ar').value,
        city_en: document.getElementById('h_city_en').value,
        city_ar: document.getElementById('h_city_ar').value,
        rating: document.getElementById('h_rating').value,
        image_url: document.getElementById('h_image').value,
        description_en: document.getElementById('h_desc_en').value,
        description_ar: document.getElementById('h_desc_ar').value
      };

      try {
        if (isEdit) {
          await window.API.put(`/api/hotels/${hotelId}`, payload);
        } else {
          await window.API.post('/api/hotels', payload);
        }
        window.showToast(t('success'), 'success');
        modal.classList.remove('show');
        loadHotels();
        loadKpiStats();
      } catch (err) {
        window.showToast(err.message, 'error');
      }
    };
  }

  async function deleteHotel(hotelId) {
    if (!confirm(window.I18n.t('delete_confirm'))) return;
    try {
      await window.API.delete(`/api/hotels/${hotelId}`);
      window.showToast(window.I18n.t('success'), 'success');
      loadHotels();
      loadKpiStats();
    } catch (err) {
      window.showToast(err.message, 'error');
    }
  }

  // ==========================================
  // 2. ROOMS CRUD
  // ==========================================
  async function loadRooms() {
    const container = document.getElementById('adminTabContent');
    const t = window.I18n.t;
    const getLoc = window.I18n.getLocalized;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">${t('loading')}</div>`;

    try {
      // Ensure hotels are loaded for dropdown
      if (hotelsCache.length === 0) {
        const hRes = await window.API.get('/api/hotels');
        hotelsCache = hRes.data || [];
      }

      const res = await window.API.get('/api/rooms');
      roomsCache = res.data || [];

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-weight: 700;">${t('admin_tab_rooms')} (${roomsCache.length})</h3>
          <button id="addRoomBtn" class="btn btn-primary btn-sm">
            ${t('btn_add_room')}
          </button>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t('th_id')}</th>
                <th>${t('th_type')}</th>
                <th>${t('th_hotel')}</th>
                <th>${t('th_price')}</th>
                <th>${t('th_capacity')}</th>
                <th>${t('th_status')}</th>
                <th>${t('th_actions')}</th>
              </tr>
            </thead>
            <tbody>
      `;

      if (roomsCache.length === 0) {
        html += `<tr><td colspan="7" style="text-align: center; padding: 1.5rem;">No rooms found.</td></tr>`;
      } else {
        roomsCache.forEach(r => {
          const isAvail = r.is_available === 1;
          html += `
            <tr>
              <td>#${r.id}</td>
              <td>
                <div style="font-weight: 600;">${getLoc(r, 'room_type')}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${r.room_type_en}</div>
              </td>
              <td>${getLoc(r, 'hotel_name')} (${getLoc(r, 'city')})</td>
              <td style="font-weight: 700; color: var(--primary);">${window.formatPrice(r.price_per_night)}</td>
              <td>${r.capacity} ${t('guests_unit')}</td>
              <td>
                <span class="badge ${isAvail ? 'badge-available' : 'badge-booked'}">
                  ${isAvail ? t('room_available') : t('room_booked')}
                </span>
              </td>
              <td>
                <div style="display: flex; gap: 0.35rem;">
                  <button class="btn btn-sm btn-outline toggle-room-btn" data-id="${r.id}" title="${t('action_toggle_avail')}">
                    ${isAvail ? 'Mark Booked' : 'Mark Avail'}
                  </button>
                  <button class="btn btn-sm btn-secondary edit-room-btn" data-id="${r.id}">${t('action_edit')}</button>
                  <button class="btn btn-sm btn-danger delete-room-btn" data-id="${r.id}">${t('action_delete')}</button>
                </div>
              </td>
            </tr>
          `;
        });
      }

      html += `</tbody></table></div>`;
      container.innerHTML = html;

      // Event listeners
      document.getElementById('addRoomBtn').onclick = () => openRoomModal();
      document.querySelectorAll('.toggle-room-btn').forEach(b => {
        b.onclick = () => toggleRoomAvailability(b.getAttribute('data-id'));
      });
      document.querySelectorAll('.edit-room-btn').forEach(b => {
        b.onclick = () => openRoomModal(b.getAttribute('data-id'));
      });
      document.querySelectorAll('.delete-room-btn').forEach(b => {
        b.onclick = () => deleteRoom(b.getAttribute('data-id'));
      });
    } catch (err) {
      container.innerHTML = `<div style="color:var(--danger);">${err.message}</div>`;
    }
  }

  function openRoomModal(roomId = null) {
    const isEdit = !!roomId;
    const room = isEdit ? roomsCache.find(r => r.id == roomId) : null;
    const t = window.I18n.t;

    const modal = document.getElementById('genericAdminModal');
    const modalTitle = document.getElementById('genericModalTitle');
    const modalBody = document.getElementById('genericModalBody');

    modalTitle.textContent = isEdit ? `Edit Room #${room.id}` : t('btn_add_room');

    let hotelOptions = hotelsCache.map(h => `
      <option value="${h.id}" ${room && room.hotel_id == h.id ? 'selected' : ''}>
        ${h.name_en} (${h.city_en})
      </option>
    `).join('');

    modalBody.innerHTML = `
      <form id="roomForm">
        <div class="form-group">
          <label class="form-label">Parent Hotel *</label>
          <select id="r_hotel_id" class="form-select" required>
            ${hotelOptions}
          </select>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">Room Type (English) *</label>
            <input type="text" id="r_type_en" class="form-control" value="${room ? room.room_type_en : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Room Type (Arabic) *</label>
            <input type="text" id="r_type_ar" class="form-control" value="${room ? room.room_type_ar : ''}" required />
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">Price per Night ($) *</label>
            <input type="number" step="1" min="1" id="r_price" class="form-control" value="${room ? room.price_per_night : '250'}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Guest Capacity *</label>
            <input type="number" min="1" max="10" id="r_capacity" class="form-control" value="${room ? room.capacity : '2'}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Amenities (Comma-separated)</label>
          <input type="text" id="r_amenities" class="form-control" value="${room ? room.amenities || '' : 'King Bed, WiFi, Sea View, Balcony'}" />
        </div>
        <div class="form-group">
          <label class="form-label">Image URL</label>
          <input type="url" id="r_image" class="form-control" value="${room ? room.image_url : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80'}" />
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" class="btn btn-secondary modal-close-btn">${t('cancel_btn')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Create Room'}</button>
        </div>
      </form>
    `;

    modal.classList.add('show');
    modalBody.querySelector('.modal-close-btn').onclick = () => modal.classList.remove('show');

    document.getElementById('roomForm').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        hotel_id: document.getElementById('r_hotel_id').value,
        room_type_en: document.getElementById('r_type_en').value,
        room_type_ar: document.getElementById('r_type_ar').value,
        price_per_night: document.getElementById('r_price').value,
        capacity: document.getElementById('r_capacity').value,
        amenities: document.getElementById('r_amenities').value,
        image_url: document.getElementById('r_image').value
      };

      try {
        if (isEdit) {
          await window.API.put(`/api/rooms/${roomId}`, payload);
        } else {
          await window.API.post('/api/rooms', payload);
        }
        window.showToast(t('success'), 'success');
        modal.classList.remove('show');
        loadRooms();
        loadKpiStats();
      } catch (err) {
        window.showToast(err.message, 'error');
      }
    };
  }

  async function toggleRoomAvailability(roomId) {
    try {
      await window.API.patch(`/api/rooms/${roomId}/availability`);
      window.showToast(window.I18n.t('success'), 'success');
      loadRooms();
      loadKpiStats();
    } catch (err) {
      window.showToast(err.message, 'error');
    }
  }

  async function deleteRoom(roomId) {
    if (!confirm(window.I18n.t('delete_confirm'))) return;
    try {
      await window.API.delete(`/api/rooms/${roomId}`);
      window.showToast(window.I18n.t('success'), 'success');
      loadRooms();
      loadKpiStats();
    } catch (err) {
      window.showToast(err.message, 'error');
    }
  }

  // ==========================================
  // 3. TOURS CRUD
  // ==========================================
  async function loadTours() {
    const container = document.getElementById('adminTabContent');
    const t = window.I18n.t;
    const getLoc = window.I18n.getLocalized;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">${t('loading')}</div>`;

    try {
      const res = await window.API.get('/api/tours');
      toursCache = res.data || [];

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-weight: 700;">${t('admin_tab_tours')} (${toursCache.length})</h3>
          <button id="addTourBtn" class="btn btn-primary btn-sm">
            ${t('btn_add_tour')}
          </button>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t('th_id')}</th>
                <th>${t('th_name')}</th>
                <th>${t('th_city')}</th>
                <th>${t('th_duration')}</th>
                <th>${t('th_price')}</th>
                <th>${t('th_seats')}</th>
                <th>${t('th_actions')}</th>
              </tr>
            </thead>
            <tbody>
      `;

      if (toursCache.length === 0) {
        html += `<tr><td colspan="7" style="text-align: center; padding: 1.5rem;">No tours found.</td></tr>`;
      } else {
        toursCache.forEach(tour => {
          html += `
            <tr>
              <td>#${tour.id}</td>
              <td>
                <div style="font-weight: 600;">${getLoc(tour, 'title')}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${tour.title_en}</div>
              </td>
              <td>${getLoc(tour, 'destination')}</td>
              <td>${tour.duration_days} ${t('days_unit')}</td>
              <td style="font-weight: 700; color: var(--primary);">${window.formatPrice(tour.price_per_person)}</td>
              <td><span class="badge ${tour.available_seats > 0 ? 'badge-available' : 'badge-booked'}">${tour.available_seats} ${t('seats_left')}</span></td>
              <td>
                <div style="display: flex; gap: 0.35rem;">
                  <button class="btn btn-sm btn-secondary edit-tour-btn" data-id="${tour.id}">${t('action_edit')}</button>
                  <button class="btn btn-sm btn-danger delete-tour-btn" data-id="${tour.id}">${t('action_delete')}</button>
                </div>
              </td>
            </tr>
          `;
        });
      }

      html += `</tbody></table></div>`;
      container.innerHTML = html;

      // Event listeners
      document.getElementById('addTourBtn').onclick = () => openTourModal();
      document.querySelectorAll('.edit-tour-btn').forEach(b => {
        b.onclick = () => openTourModal(b.getAttribute('data-id'));
      });
      document.querySelectorAll('.delete-tour-btn').forEach(b => {
        b.onclick = () => deleteTour(b.getAttribute('data-id'));
      });
    } catch (err) {
      container.innerHTML = `<div style="color:var(--danger);">${err.message}</div>`;
    }
  }

  function openTourModal(tourId = null) {
    const isEdit = !!tourId;
    const tour = isEdit ? toursCache.find(x => x.id == tourId) : null;
    const t = window.I18n.t;

    const modal = document.getElementById('genericAdminModal');
    const modalTitle = document.getElementById('genericModalTitle');
    const modalBody = document.getElementById('genericModalBody');

    modalTitle.textContent = isEdit ? `Edit Tour: ${tour.title_en}` : t('btn_add_tour');

    modalBody.innerHTML = `
      <form id="tourForm">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">Tour Title (English) *</label>
            <input type="text" id="t_title_en" class="form-control" value="${tour ? tour.title_en : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Tour Title (Arabic) *</label>
            <input type="text" id="t_title_ar" class="form-control" value="${tour ? tour.title_ar : ''}" required />
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">Destination (English) *</label>
            <input type="text" id="t_dest_en" class="form-control" value="${tour ? tour.destination_en : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Destination (Arabic) *</label>
            <input type="text" id="t_dest_ar" class="form-control" value="${tour ? tour.destination_ar : ''}" required />
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">Duration (Days) *</label>
            <input type="number" min="1" id="t_duration" class="form-control" value="${tour ? tour.duration_days : '1'}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Price per Person ($) *</label>
            <input type="number" min="1" id="t_price" class="form-control" value="${tour ? tour.price_per_person : '150'}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Available Seats *</label>
            <input type="number" min="0" id="t_seats" class="form-control" value="${tour ? tour.available_seats : '15'}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Cover Image URL</label>
          <input type="url" id="t_image" class="form-control" value="${tour ? tour.image_url : 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1000&q=80'}" />
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" class="btn btn-secondary modal-close-btn">${t('cancel_btn')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Create Tour'}</button>
        </div>
      </form>
    `;

    modal.classList.add('show');
    modalBody.querySelector('.modal-close-btn').onclick = () => modal.classList.remove('show');

    document.getElementById('tourForm').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        title_en: document.getElementById('t_title_en').value,
        title_ar: document.getElementById('t_title_ar').value,
        destination_en: document.getElementById('t_dest_en').value,
        destination_ar: document.getElementById('t_dest_ar').value,
        duration_days: document.getElementById('t_duration').value,
        price_per_person: document.getElementById('t_price').value,
        available_seats: document.getElementById('t_seats').value,
        image_url: document.getElementById('t_image').value
      };

      try {
        if (isEdit) {
          await window.API.put(`/api/tours/${tourId}`, payload);
        } else {
          await window.API.post('/api/tours', payload);
        }
        window.showToast(t('success'), 'success');
        modal.classList.remove('show');
        loadTours();
        loadKpiStats();
      } catch (err) {
        window.showToast(err.message, 'error');
      }
    };
  }

  async function deleteTour(tourId) {
    if (!confirm(window.I18n.t('delete_confirm'))) return;
    try {
      await window.API.delete(`/api/tours/${tourId}`);
      window.showToast(window.I18n.t('success'), 'success');
      loadTours();
      loadKpiStats();
    } catch (err) {
      window.showToast(err.message, 'error');
    }
  }

  // ==========================================
  // 4. BOOKINGS MANAGEMENT
  // ==========================================
  async function loadBookings() {
    const container = document.getElementById('adminTabContent');
    const t = window.I18n.t;
    const getLoc = window.I18n.getLocalized;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">${t('loading')}</div>`;

    try {
      const res = await window.API.get('/api/admin/bookings');
      const bookings = res.data || [];

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-weight: 700;">${t('admin_tab_bookings')} (${bookings.length})</h3>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t('th_id')}</th>
                <th>${t('th_customer')}</th>
                <th>${t('th_type')}</th>
                <th>${t('th_dates')}</th>
                <th>${t('th_total')}</th>
                <th>${t('th_status')}</th>
                <th>${t('th_payment')}</th>
                <th>${t('th_actions')}</th>
              </tr>
            </thead>
            <tbody>
      `;

      if (bookings.length === 0) {
        html += `<tr><td colspan="8" style="text-align: center; padding: 1.5rem;">No customer bookings recorded yet.</td></tr>`;
      } else {
        bookings.forEach(b => {
          const itemLabel = b.booking_type === 'hotel'
            ? `${getLoc(b, 'room_type')} - ${getLoc(b, 'hotel_name')}`
            : getLoc(b, 'tour_title');

          html += `
            <tr>
              <td>#${b.id}</td>
              <td>
                <div style="font-weight: 600;">${b.customer_name}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${b.customer_email} • ${b.customer_phone || ''}</div>
              </td>
              <td>
                <span class="badge ${b.booking_type === 'hotel' ? 'badge-role-customer' : 'badge-role-admin'}">
                  ${b.booking_type.toUpperCase()}
                </span>
                <div style="font-size: 0.8rem; margin-top: 3px;">${itemLabel}</div>
              </td>
              <td>
                <div>In: ${b.check_in_date}</div>
                ${b.check_out_date ? `<div style="font-size: 0.75rem; color: var(--text-muted);">Out: ${b.check_out_date}</div>` : ''}
              </td>
              <td style="font-weight: 700; color: var(--primary);">${window.formatPrice(b.total_price)}</td>
              <td>
                <span class="badge badge-${b.status}">
                  ${b.status}
                </span>
              </td>
              <td>
                <span class="badge badge-${b.payment_status || 'unpaid'}">
                  ${b.payment_status || 'unpaid'}
                </span>
                <div style="font-size: 0.7rem; color: var(--text-muted);">${b.transaction_ref || ''}</div>
              </td>
              <td>
                <select class="form-select status-select" data-id="${b.id}" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                  <option value="confirmed" ${b.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                  <option value="pending" ${b.status === 'pending' ? 'selected' : ''}>Pending</option>
                  <option value="cancelled" ${b.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
              </td>
            </tr>
          `;
        });
      }

      html += `</tbody></table></div>`;
      container.innerHTML = html;

      // Status change listeners
      document.querySelectorAll('.status-select').forEach(sel => {
        sel.onchange = async () => {
          const id = sel.getAttribute('data-id');
          const newStatus = sel.value;
          try {
            await window.API.put(`/api/admin/bookings/${id}/status`, { status: newStatus });
            window.showToast(t('success'), 'success');
            loadBookings();
            loadKpiStats();
          } catch (err) {
            window.showToast(err.message, 'error');
          }
        };
      });
    } catch (err) {
      container.innerHTML = `<div style="color:var(--danger);">${err.message}</div>`;
    }
  }

  // ==========================================
  // 5. PAYMENTS MANAGEMENT
  // ==========================================
  async function loadPayments() {
    const container = document.getElementById('adminTabContent');
    const t = window.I18n.t;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">${t('loading')}</div>`;

    try {
      const res = await window.API.get('/api/admin/payments');
      const payments = res.data || [];

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-weight: 700;">${t('admin_tab_payments')} (${payments.length})</h3>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t('th_id')}</th>
                <th>${t('th_txn')}</th>
                <th>${t('th_customer')}</th>
                <th>${t('th_total')}</th>
                <th>${t('th_method')}</th>
                <th>${t('th_status')}</th>
                <th>${t('th_dates')}</th>
                <th>${t('th_actions')}</th>
              </tr>
            </thead>
            <tbody>
      `;

      if (payments.length === 0) {
        html += `<tr><td colspan="8" style="text-align: center; padding: 1.5rem;">No payment transactions recorded.</td></tr>`;
      } else {
        payments.forEach(p => {
          html += `
            <tr>
              <td>#${p.id}</td>
              <td style="font-family: monospace; font-weight: 600;">${p.transaction_ref}</td>
              <td>
                <div style="font-weight: 600;">${p.customer_name}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${p.customer_email}</div>
              </td>
              <td style="font-weight: 700; color: var(--primary);">${window.formatPrice(p.amount)}</td>
              <td><span style="text-transform: capitalize;">${p.payment_method.replace('_', ' ')}</span></td>
              <td>
                <span class="badge badge-${p.payment_status}">
                  ${p.payment_status}
                </span>
              </td>
              <td style="font-size: 0.8rem; color: var(--text-muted);">${new Date(p.paid_at).toLocaleString()}</td>
              <td>
                <select class="form-select payment-status-select" data-id="${p.id}" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                  <option value="paid" ${p.payment_status === 'paid' ? 'selected' : ''}>Paid</option>
                  <option value="unpaid" ${p.payment_status === 'unpaid' ? 'selected' : ''}>Unpaid</option>
                  <option value="refunded" ${p.payment_status === 'refunded' ? 'selected' : ''}>Refunded</option>
                </select>
              </td>
            </tr>
          `;
        });
      }

      html += `</tbody></table></div>`;
      container.innerHTML = html;

      document.querySelectorAll('.payment-status-select').forEach(sel => {
        sel.onchange = async () => {
          const id = sel.getAttribute('data-id');
          const status = sel.value;
          try {
            await window.API.put(`/api/admin/payments/${id}/status`, { payment_status: status });
            window.showToast(t('success'), 'success');
            loadPayments();
            loadKpiStats();
          } catch (err) {
            window.showToast(err.message, 'error');
          }
        };
      });
    } catch (err) {
      container.innerHTML = `<div style="color:var(--danger);">${err.message}</div>`;
    }
  }

  // ==========================================
  // 6. PROMO CODES ENGINE (CRUD & TOGGLE)
  // ==========================================
  async function loadPromoCodes() {
    const container = document.getElementById('adminTabContent');
    const t = window.I18n.t;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">${t('loading')}</div>`;

    try {
      const res = await window.API.get('/api/promo-codes');
      const promos = res.data || [];

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
          <div>
            <h3 style="font-weight: 700;">${t('admin_tab_promos') || 'إدارة أكواد الخصم الترويجية'} (${promos.length})</h3>
            <p style="font-size: 0.8125rem; color: var(--text-muted);">إنشاء وتفعيل أكواد الخصم لحملات التسويق مع تتبع الوفورات الممنوحة للعملاء</p>
          </div>
          <button id="addPromoBtn" class="btn btn-primary btn-sm">
            <span><i data-lucide="plus"></i></span> ${t('btn_add_promo') || 'إضافة كود خصم جديد'}
          </button>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t('th_id') || 'المعرف'}</th>
                <th>كود الخصم (Code)</th>
                <th>نسبة الخصم</th>
                <th>تاريخ الانتهاء</th>
                <th>مرات الاستخدام</th>
                <th>إجمالي الوفورات الممنوحة</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
      `;

      if (promos.length === 0) {
        html += `<tr><td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-muted);">لا توجد أكواد خصم مسجلة حتى الآن.</td></tr>`;
      } else {
        promos.forEach(p => {
          const isActive = p.is_active === 1;
          const isExpired = p.expiry_date && new Date(p.expiry_date) < new Date(new Date().toDateString());

          html += `
            <tr>
              <td>#${p.id}</td>
              <td><span style="font-family: monospace; font-weight: 800; font-size: 1.05rem; color: var(--primary); background: var(--bg-tertiary); padding: 3px 8px; border-radius: 4px;">${p.code}</span></td>
              <td style="font-weight: 700; color: var(--secondary);">${p.discount_percent}%</td>
              <td style="font-size: 0.85rem;">${p.expiry_date || 'دائم'} ${isExpired ? '<span style="color:var(--danger); font-size:0.75rem;">(منتهي)</span>' : ''}</td>
              <td style="font-weight: 600;">${p.usage_count || 0} عملية</td>
              <td style="font-weight: 700; color: var(--accent);">$${parseFloat(p.total_savings_granted || 0).toFixed(2)}</td>
              <td>
                <span class="badge ${isActive && !isExpired ? 'badge-confirmed' : 'badge-cancelled'}">
                  ${isActive && !isExpired ? 'مفعّل (Active)' : (isExpired ? 'منتهي (Expired)' : 'معطل (Disabled)')}
                </span>
              </td>
              <td>
                <div style="display: flex; gap: 0.35rem;">
                  <button class="btn btn-sm ${isActive ? 'btn-secondary' : 'btn-outline'} toggle-promo-btn" data-id="${p.id}" title="تغيير حالة التفعيل">
                    ${isActive ? 'تعطيل' : 'تفعيل'}
                  </button>
                  <button class="btn btn-sm btn-danger delete-promo-btn" data-id="${p.id}" data-code="${p.code}" title="حذف الكود">
                    حذف
                  </button>
                </div>
              </td>
            </tr>
          `;
        });
      }

      html += `</tbody></table></div>`;
      container.innerHTML = html;

      // Add Promo Button
      document.getElementById('addPromoBtn').onclick = () => openPromoModal();

      // Toggle Active status buttons
      document.querySelectorAll('.toggle-promo-btn').forEach(btn => {
        btn.onclick = async () => {
          const id = btn.getAttribute('data-id');
          try {
            await window.API.put(`/api/promo-codes/${id}/toggle`);
            window.showToast(t('success') || 'تم تحديث حالة الكود بنجاح', 'success');
            loadPromoCodes();
          } catch (err) {
            window.showToast(err.message, 'error');
          }
        };
      });

      // Delete Promo buttons
      document.querySelectorAll('.delete-promo-btn').forEach(btn => {
        btn.onclick = async () => {
          const id = btn.getAttribute('data-id');
          const code = btn.getAttribute('data-code');
          if (!confirm(`هل أنت متأكد من حذف كود الخصم "${code}"؟`)) return;

          try {
            await window.API.delete(`/api/promo-codes/${id}`);
            window.showToast(t('success') || 'تم حذف كود الخصم', 'success');
            loadPromoCodes();
          } catch (err) {
            window.showToast(err.message, 'error');
          }
        };
      });

    } catch (err) {
      container.innerHTML = `<div style="color:var(--danger);">${err.message}</div>`;
    }
  }

  function openPromoModal() {
    const modal = document.getElementById('genericAdminModal');
    const titleEl = document.getElementById('genericModalTitle');
    const bodyEl = document.getElementById('genericModalBody');
    const t = window.I18n.t;

    titleEl.textContent = t('btn_add_promo') || 'إضافة كود خصم جديد';

    const tomorrow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    bodyEl.innerHTML = `
      <form id="promoCrudForm" style="display: flex; flex-direction: column; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">كود الخصم (Promo Code)*</label>
          <input type="text" id="promoCodeInput" class="form-control" placeholder="مثال: WINTER25" required style="text-transform: uppercase; font-weight: 700; letter-spacing: 1px;" />
          <small style="color: var(--text-muted); font-size: 0.75rem;">سيتم تحويل الكود تلقائياً لأحرف كبيرة بالإنجليزية</small>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label">نسبة الخصم (%)*</label>
            <input type="number" id="promoPercentInput" class="form-control" min="1" max="100" value="15" required />
          </div>
          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label">تاريخ الانتهاء (Expiry Date)*</label>
            <input type="date" id="promoExpiryInput" class="form-control" value="${tomorrow}" required />
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
          <input type="checkbox" id="promoIsActiveInput" checked style="width: 18px; height: 18px; cursor: pointer;" />
          <label for="promoIsActiveInput" style="font-weight: 600; cursor: pointer; font-size: 0.9rem;">تفعيل الكود فوراً للاستخدام</label>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; border-top: 1px solid var(--border-color); padding-top: 1rem; margin-top: 0.5rem;">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('genericAdminModal').classList.remove('show')">إلغاء</button>
          <button type="submit" class="btn btn-primary" id="savePromoBtn">حفظ كود الخصم</button>
        </div>
      </form>
    `;

    modal.classList.add('show');

    document.getElementById('promoCrudForm').onsubmit = async (e) => {
      e.preventDefault();
      const saveBtn = document.getElementById('savePromoBtn');

      const code = document.getElementById('promoCodeInput').value.trim().toUpperCase();
      const discount_percent = parseFloat(document.getElementById('promoPercentInput').value);
      const expiry_date = document.getElementById('promoExpiryInput').value;
      const is_active = document.getElementById('promoIsActiveInput').checked ? 1 : 0;

      if (!code || isNaN(discount_percent) || !expiry_date) {
        window.showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
      }

      try {
        saveBtn.disabled = true;
        saveBtn.textContent = 'جاري الحفظ...';

        await window.API.post('/api/promo-codes', {
          code,
          discount_percent,
          expiry_date,
          is_active
        });

        window.showToast(t('success') || 'تم إنشاء كود الخصم بنجاح', 'success');
        modal.classList.remove('show');
        loadPromoCodes();
      } catch (err) {
        window.showToast(err.message, 'error');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'حفظ كود الخصم';
      }
    };
  }

  // ==========================================
  // 7. AUDIT TRAIL LOGS (SECURITY & COMPLIANCE)
  // ==========================================
  async function loadAuditLogs() {
    const container = document.getElementById('adminTabContent');
    const t = window.I18n.t;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">${t('loading')}</div>`;

    try {
      const res = await window.API.get('/api/admin/audit-logs');
      const logs = res.data || [];

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
          <div>
            <h3 style="font-weight: 700;">${t('admin_tab_audit') || 'سجل الرقابة والتدقيق الأمني'} (${logs.length})</h3>
            <p style="font-size: 0.8125rem; color: var(--text-muted);">سجل غير قابل للتعديل يوثق كافة العمليات الحساسة وتعديلات الأسعار والإلغاءات</p>
          </div>
          <button id="refreshAuditBtn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
            <span><i data-lucide="refresh-cw"></i></span> تحديث السجل
          </button>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>التاريخ والوقت</th>
                <th>الجهة الفاعلة (Actor)</th>
                <th>نوع العملية (Action)</th>
                <th>الكيان المستهدف (Entity)</th>
                <th>تفاصيل الإجراء</th>
              </tr>
            </thead>
            <tbody>
      `;

      if (logs.length === 0) {
        html += `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">لا توجد سجلات تدقيق حتى الآن.</td></tr>`;
      } else {
        logs.forEach(log => {
          let badgeClass = 'badge-role-customer';
          if (log.action_type.includes('CREATE')) badgeClass = 'badge-confirmed';
          else if (log.action_type.includes('UPDATE')) badgeClass = 'badge-available';
          else if (log.action_type.includes('CANCEL') || log.action_type.includes('DELETE')) badgeClass = 'badge-cancelled';
          else if (log.action_type.includes('PROMO')) badgeClass = 'badge-role-admin';

          html += `
            <tr>
              <td style="font-size: 0.8rem; color: var(--text-muted);">#${log.id}</td>
              <td style="font-size: 0.8125rem; white-space: nowrap; font-family: monospace;">${new Date(log.created_at).toLocaleString()}</td>
              <td>
                <div style="font-weight: 600; font-size: 0.875rem;">${log.actor_name || 'System / Guest'}</div>
                <div style="font-size: 0.725rem; color: var(--text-muted);">ID: ${log.actor_id || 'N/A'}</div>
              </td>
              <td>
                <span class="badge ${badgeClass}" style="font-size: 0.75rem; letter-spacing: 0.5px;">
                  ${log.action_type}
                </span>
              </td>
              <td style="font-weight: 700; color: var(--secondary); font-size: 0.85rem;">${log.entity_name}</td>
              <td style="font-size: 0.8125rem; color: var(--text-secondary); max-width: 380px;">${log.details || '—'}</td>
            </tr>
          `;
        });
      }

      html += `</tbody></table></div>`;
      container.innerHTML = html;

      document.getElementById('refreshAuditBtn').onclick = () => loadAuditLogs();

    } catch (err) {
      container.innerHTML = `<div style="color:var(--danger);">${err.message}</div>`;
    }
  }

  // ==========================================
  // 8. USERS AUDIT
  // ==========================================
  async function loadUsers() {
    const container = document.getElementById('adminTabContent');
    const t = window.I18n.t;

    container.innerHTML = `<div style="text-align:center; padding: 2rem;">${t('loading')}</div>`;

    try {
      const res = await window.API.get('/api/admin/users');
      const users = res.data || [];

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-weight: 700;">${t('admin_tab_users')} (${users.length})</h3>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t('th_id')}</th>
                <th>${t('th_name')}</th>
                <th>${t('th_phone')}</th>
                <th>${t('th_role')}</th>
                <th>${t('th_rooms')} (Bookings)</th>
                <th>${t('th_total')} Spent</th>
                <th>${t('th_joined')}</th>
              </tr>
            </thead>
            <tbody>
      `;

      users.forEach(u => {
        html += `
          <tr>
            <td>#${u.id}</td>
            <td>
              <div style="font-weight: 600;">${u.full_name}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${u.email}</div>
            </td>
            <td>${u.phone || '—'}</td>
            <td>
              <span class="badge ${u.role === 'admin' ? 'badge-role-admin' : 'badge-role-customer'}">
                ${u.role}
              </span>
            </td>
            <td><strong>${u.total_bookings}</strong> reservations</td>
            <td style="font-weight: 700; color: var(--primary);">${window.formatPrice(u.total_spent)}</td>
            <td style="font-size: 0.8rem; color: var(--text-muted);">${new Date(u.created_at).toLocaleDateString()}</td>
          </tr>
        `;
      });

      html += `</tbody></table></div>`;
      container.innerHTML = html;
    } catch (err) {
      container.innerHTML = `<div style="color:var(--danger);">${err.message}</div>`;
    }
  }

  window.Admin = {
    loadKpi: loadKpiStats,
    loadTab: loadTabContent
  };
})();
