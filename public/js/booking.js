/**
 * Booking & Real-Time Price Calculator Module (booking.js)
 * Manages modal dialogs, dynamic live price computation (nights/guests * rate + 10% tax),
 * availability verification, and booking creation.
 */

(function () {
  let currentBookingContext = null;
  let appliedPromoCode = null;
  let appliedDiscountPercent = 0;

  /**
   * Opens the booking modal for a Hotel Room or a Guided Tour
   */
  function openBookingModal(type, item) {
    if (!window.Auth.isLoggedIn()) {
      window.showToast(window.I18n.t('nav_signin') + ' required to book.', 'info');
      setTimeout(() => {
        const page = window.location.pathname.split('/').pop() || 'index.html';
        window.location.href = 'login.html?redirect=' + encodeURIComponent(page);
      }, 800);
      return;
    }

    currentBookingContext = {
      type,
      item
    };

    // Reset Promo State
    appliedPromoCode = null;
    appliedDiscountPercent = 0;

    const modal = document.getElementById('bookingModal');
    if (!modal) return;

    const t = window.I18n.t;
    const getLoc = window.I18n.getLocalized;

    // Reset Promo input & feedback
    const promoInput = document.getElementById('bookingPromoCode');
    const promoFeedback = document.getElementById('promoFeedback');
    const discountRow = document.getElementById('calcDiscountRow');
    if (promoInput) promoInput.value = '';
    if (promoFeedback) {
      promoFeedback.style.display = 'none';
      promoFeedback.textContent = '';
    }
    if (discountRow) discountRow.style.display = 'none';

    // Set modal title & item preview
    const titleEl = document.getElementById('modalItemTitle');
    const subtitleEl = document.getElementById('modalItemSubtitle');
    const rateEl = document.getElementById('modalBaseRate');
    const checkOutGroup = document.getElementById('checkOutGroup');
    const checkInLabel = document.getElementById('checkInLabel');
    const checkOutLabel = document.getElementById('checkOutLabel');
    const checkInInput = document.getElementById('bookingCheckIn');
    const checkOutInput = document.getElementById('bookingCheckOut');
    const guestsInput = document.getElementById('bookingGuests');

    // Default dates: tomorrow for check-in, 3 days later for check-out
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    const threeDaysLater = new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000);

    const minDateStr = tomorrow.toISOString().split('T')[0];
    checkInInput.min = minDateStr;
    checkInInput.value = minDateStr;

    // Both Hotel and Tour maintain side-by-side 2-column layout without gaps
    checkOutGroup.style.display = 'flex';

    if (type === 'hotel') {
      titleEl.textContent = getLoc(item, 'room_type');
      subtitleEl.textContent = `${getLoc(item, 'hotel_name') || ''} • ${getLoc(item, 'city') || ''}`;
      rateEl.textContent = `${window.formatPrice(item.price_per_night)} ${t('per_night')}`;

      checkInLabel.textContent = t('check_in_date');
      if (checkOutLabel) checkOutLabel.textContent = t('check_out_date');

      // Hotel: Both Check-in and Check-out are active date pickers
      checkInInput.readOnly = false;
      checkOutInput.readOnly = false;
      checkOutInput.removeAttribute('readonly');
      checkOutInput.style.backgroundColor = '';
      checkOutInput.style.cursor = '';

      checkOutInput.min = new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      checkOutInput.value = threeDaysLater.toISOString().split('T')[0];

      guestsInput.max = item.capacity || 4;
      guestsInput.value = Math.min(2, item.capacity || 2);
    } else {
      titleEl.textContent = getLoc(item, 'title');
      subtitleEl.textContent = `${getLoc(item, 'destination') || ''} • ${item.duration_days} ${t('days_unit')}`;
      rateEl.textContent = `${window.formatPrice(item.price_per_person)} ${t('per_person')}`;

      // Tour: Start Date on left, End Date auto-calculated (readonly) on right
      checkInLabel.textContent = t('tour_start_date');
      if (checkOutLabel) checkOutLabel.textContent = t('tour_end_date');

      checkInInput.readOnly = false;
      checkOutInput.readOnly = true;
      checkOutInput.setAttribute('readonly', 'true');
      checkOutInput.style.backgroundColor = 'var(--bg-tertiary)';
      checkOutInput.style.cursor = 'default';

      calculateTourEndDate();

      guestsInput.max = item.available_seats || 10;
      guestsInput.value = 1;
    }

    function calculateTourEndDate() {
      if (!currentBookingContext || currentBookingContext.type !== 'tour') return;
      const duration = parseInt(currentBookingContext.item.duration_days) || 1;
      const start = new Date(checkInInput.value || minDateStr);
      if (!isNaN(start.getTime())) {
        const end = new Date(start.getTime() + duration * 24 * 60 * 60 * 1000);
        checkOutInput.value = end.toISOString().split('T')[0];
      }
    }

    // Attach real-time input change listeners
    checkInInput.oninput = () => {
      if (currentBookingContext && currentBookingContext.type === 'tour') {
        calculateTourEndDate();
      } else if (currentBookingContext && currentBookingContext.type === 'hotel') {
        const inDate = new Date(checkInInput.value);
        if (!isNaN(inDate.getTime())) {
          const nextDay = new Date(inDate.getTime() + 24 * 60 * 60 * 1000);
          const nextDayStr = nextDay.toISOString().split('T')[0];
          checkOutInput.min = nextDayStr;
          if (checkOutInput.value <= checkInInput.value) {
            checkOutInput.value = nextDayStr;
          }
        }
      }
      updatePriceBreakdown();
    };

    checkOutInput.oninput = updatePriceBreakdown;
    guestsInput.oninput = updatePriceBreakdown;

    // Initial price calculation
    updatePriceBreakdown();

    // Show modal
    modal.classList.add('show');
  }

  /**
   * Real-time dynamic price calculation with Promo Code discount
   */
  function updatePriceBreakdown() {
    if (!currentBookingContext) return;

    const { type, item } = currentBookingContext;
    const t = window.I18n.t;

    const checkInInput = document.getElementById('bookingCheckIn');
    const checkOutInput = document.getElementById('bookingCheckOut');
    const guestsInput = document.getElementById('bookingGuests');

    const durationLabelEl = document.getElementById('calcDurationLabel');
    const durationValEl = document.getElementById('calcDurationValue');
    const subtotalEl = document.getElementById('calcSubtotal');
    const discountRow = document.getElementById('calcDiscountRow');
    const discountLabelEl = document.getElementById('calcDiscountLabel');
    const discountValEl = document.getElementById('calcDiscountValue');
    const taxEl = document.getElementById('calcTax');
    const totalEl = document.getElementById('calcTotal');

    const guests = Math.max(1, parseInt(guestsInput.value) || 1);

    let subtotal = 0;

    if (type === 'hotel') {
      const checkIn = new Date(checkInInput.value);
      const checkOut = new Date(checkOutInput.value);
      let nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      if (isNaN(nights) || nights < 1) nights = 1;

      durationLabelEl.textContent = `${nights} ${t('per_night').replace('/', '').trim()}`;
      durationValEl.textContent = `${window.formatPrice(item.price_per_night)} × ${nights}`;

      subtotal = nights * item.price_per_night;
    } else {
      durationLabelEl.textContent = `${guests} ${t('guests_unit')}`;
      durationValEl.textContent = `${window.formatPrice(item.price_per_person)} × ${guests}`;

      subtotal = guests * item.price_per_person;
    }

    // Apply promo discount if active
    let discountAmount = 0;
    if (appliedDiscountPercent > 0) {
      discountAmount = Math.round(subtotal * (appliedDiscountPercent / 100) * 100) / 100;
      if (discountRow) {
        discountRow.style.display = 'flex';
        discountLabelEl.textContent = `${t('promo_discount_label') || 'خصم كود الترويجي'} (${appliedPromoCode} - ${appliedDiscountPercent}%)`;
        discountValEl.textContent = `-${window.formatPrice(discountAmount, true)}`;
      }
    } else {
      if (discountRow) discountRow.style.display = 'none';
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const tax = Math.round(discountedSubtotal * 0.10 * 100) / 100;
    const grandTotal = Math.round((discountedSubtotal + tax) * 100) / 100;

    subtotalEl.textContent = window.formatPrice(subtotal, true);
    taxEl.textContent = window.formatPrice(tax, true);
    totalEl.textContent = window.formatPrice(grandTotal, true);
  }

  /**
   * Applies and validates a promo code
   */
  async function handleApplyPromo() {
    const promoInput = document.getElementById('bookingPromoCode');
    const feedback = document.getElementById('promoFeedback');
    const btn = document.getElementById('applyPromoBtn');
    const t = window.I18n.t;

    if (!promoInput || !feedback) return;
    const code = promoInput.value.trim().toUpperCase();

    if (!code) {
      feedback.style.display = 'block';
      feedback.style.color = 'var(--danger)';
      feedback.textContent = t('promo_enter_code') || 'يرجى إدخال كود الخصم أولاً';
      return;
    }

    try {
      if (btn) {
        btn.disabled = true;
        btn.textContent = '...';
      }

      const res = await window.API.post('/api/promo-codes/validate', { code });
      if (res.success && res.data) {
        appliedPromoCode = res.data.code;
        appliedDiscountPercent = res.data.discount_percent;

        feedback.style.display = 'block';
        feedback.style.color = 'var(--secondary)';
        feedback.innerHTML = `<i data-lucide="check-circle-2" style="width:1em;height:1em;vertical-align:middle;margin-inline-end:0.25rem;"></i> ${t('promo_applied_success') || 'تم تفعيل الخصم بنجاح'}: ${res.data.discount_percent}% off!`;
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
          window.lucide.createIcons();
        }
        updatePriceBreakdown();
      }
    } catch (err) {
      appliedPromoCode = null;
      appliedDiscountPercent = 0;
      feedback.style.display = 'block';
      feedback.style.color = 'var(--danger)';
      feedback.textContent = err.message || (t('promo_invalid') || 'كود الخصم غير صالح أو منتهي الصلاحية');
      updatePriceBreakdown();
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = t('apply_promo_btn') || 'تطبيق الخصم';
      }
    }
  }

  /**
   * Closes booking modal
   */
  function closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    if (modal) modal.classList.remove('show');
    currentBookingContext = null;
    appliedPromoCode = null;
    appliedDiscountPercent = 0;
  }

  /**
   * Submits booking and payment to backend
   */
  async function submitBooking(event) {
    if (event) event.preventDefault();

    if (!currentBookingContext) return;

    const { type, item } = currentBookingContext;
    const checkInInput = document.getElementById('bookingCheckIn');
    const checkOutInput = document.getElementById('bookingCheckOut');
    const guestsInput = document.getElementById('bookingGuests');
    const methodInput = document.getElementById('bookingPaymentMethod');
    const submitBtn = document.getElementById('submitBookingBtn');

    const check_in_date = checkInInput.value;
    const check_out_date = checkOutInput.value || null;
    const guests_count = parseInt(guestsInput.value) || 1;
    const payment_method = methodInput.value || 'credit_card';

    if (!check_in_date) {
      window.showToast('Please select a valid check-in date.', 'error');
      return;
    }

    if (type === 'hotel' && check_out_date <= check_in_date) {
      window.showToast('Check-out date must be after check-in date.', 'error');
      return;
    }

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = window.I18n.t('loading');

      const payload = {
        booking_type: type,
        item_id: item.id,
        check_in_date,
        check_out_date,
        guests_count,
        payment_method,
        promo_code: appliedPromoCode || undefined
      };

      const response = await window.API.post('/api/bookings', payload);

      if (response.success) {
        window.showToast(window.I18n.t('success'), 'success');
        closeBookingModal();

        const bookingId = response.booking_id || (response.data && response.data.id);
        const redirectUrl = bookingId ? `voucher.html?id=${bookingId}` : 'dashboard.html';

        // Instant redirect to voucher for confirmed reservation
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 800);
      }
    } catch (err) {
      window.showToast(err.message || 'Booking submission failed.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = window.I18n.t('confirm_booking_btn');
    }
  }

  // Setup modal close handlers on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('bookingModal');
    if (modal) {
      modal.querySelectorAll('.modal-close, .modal-cancel-btn').forEach(btn => {
        btn.addEventListener('click', closeBookingModal);
      });

      const form = document.getElementById('bookingForm');
      if (form) {
        form.addEventListener('submit', submitBooking);
      }

      const applyPromoBtn = document.getElementById('applyPromoBtn');
      if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', handleApplyPromo);
      }

      const promoInput = document.getElementById('bookingPromoCode');
      if (promoInput) {
        promoInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleApplyPromo();
          }
        });
      }
    }
  });

  window.Booking = {
    open: openBookingModal,
    close: closeBookingModal,
    updatePrice: updatePriceBreakdown
  };
})();
