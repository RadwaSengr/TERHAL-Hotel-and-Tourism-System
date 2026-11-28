/**
 * Internationalization & Localization Manager (i18n.js)
 * TERHAL (ترحال) - Egypt's Premier Hospitality & Tourism Platform.
 * Seamless English (LTR) and Arabic (RTL) localization with database field mapping.
 */

(function () {
  const LANG_KEY = 'terhal_lang';

  const translations = {
    en: {
      // Branding & Navbar
      brand_name: 'TERHAL',
      brand_name_ar: 'ترحال',
      brand_tagline: 'Luxury Egyptian Hospitality & Tours',
      nav_home: 'Hotels & Stays',
      nav_tours: 'Tours & Experiences',
      nav_dashboard: 'My Bookings',
      nav_admin: 'Admin Control',
      nav_login: 'Login',
      nav_signin: 'Login',
      nav_signup: 'Sign Up',
      nav_logout: 'Logout',
      badge_admin: 'Admin',
      user_system_admin: 'System Administrator',
      welcome_user: 'Welcome',

      // Hero Section
      hero_badge: '🇪🇬 Authentic Egypt Hospitality & Expeditions',
      hero_title: 'Explore Egypt: Timeless Wonders & Red Sea Escapes',
      hero_subtitle: 'Handpicked luxury Nile-front hotels, Pyramids-view suites, Red Sea diving resorts, and curated historical expeditions.',
      tab_hotels: 'Hotels & Nile Resorts',
      tab_tours: 'Egyptian Tours & Safaris',

      // Quick Destination Filter Pills
      dest_all: 'All Egypt',
      dest_cairo: 'Cairo & Giza',
      dest_sharm: 'Sharm El Sheikh',
      dest_hurghada: 'Hurghada & El Gouna',
      dest_luxor: 'Luxor',
      dest_aswan: 'Aswan',
      dest_alex: 'Alexandria',
      dest_siwa: 'Siwa Oasis',

      // Filters
      filter_city: 'City / Destination',
      filter_city_all: 'All Egyptian Destinations',
      filter_price_max: 'Max Price per Night / Person',
      filter_rating: 'Min Rating',
      filter_rating_all: 'Any Rating',
      filter_capacity: 'Guests Capacity',
      filter_capacity_any: 'Any Capacity',
      filter_duration: 'Tour Duration',
      filter_duration_any: 'Any Duration',
      filter_search_placeholder: 'Search by hotel, room, or tour keyword...',
      filter_reset: 'Reset Filters',

      // Catalog View Header
      catalog_heading_hotels: 'Featured Hotels & Resorts',
      catalog_heading_tours: 'Curated Tours & Expeditions',
      view_mode_1col: 'Single Card View',
      view_mode_2col: '2-Column Grid View',

      // Hotel & Room Cards
      per_night: '/ night',
      per_person: '/ person',
      available_rooms: 'Available rooms',
      capacity_label: 'Capacity',
      guests_unit: 'Guests',
      days_unit: 'Days',
      seats_left: 'seats left',
      view_rooms_btn: 'View Rooms & Book',
      book_tour_btn: 'Book Experience',
      room_available: 'Available Now',
      room_booked: 'Booked / Unavailable',
      select_room_btn: 'Select & Book',

      // Booking Modal & Live Calculator
      modal_book_title: 'Reserve Your Experience',
      check_in_date: 'Check-in Date',
      check_out_date: 'Check-out Date',
      tour_start_date: 'Start Date',
      tour_end_date: 'End Date',
      guests_count: 'Number of Guests / Travelers',
      payment_method: 'Payment Method',
      pay_credit: 'Credit / Debit Card (Visa/Mastercard)',
      pay_apple: 'Apple Pay',
      pay_paypal: 'PayPal',
      pay_cash: 'Pay upon Arrival',
      price_breakdown: 'Price Breakdown',
      base_rate: 'Base Rate',
      duration_label: 'Duration',
      subtotal_label: 'Subtotal',
      tourism_tax: 'Tourism Tax & VAT (10%)',
      total_price: 'Total Amount Due',
      currency_symbol: 'EGP',
      confirm_booking_btn: 'Confirm & Pay Securely',
      cancel_btn: 'Cancel',
      close_btn: 'Close',

      // Policy & Notices
      cancellation_policy_notice: '48-Hour Free Cancellation Policy: You can cancel free of charge with a full refund up to 48 hours prior to check-in.',
      cancellation_policy_strict: 'Reservations cancelled within 48 hours of arrival are non-refundable according to hotel terms.',

      // Customer Dashboard
      my_bookings_title: 'My Bookings & Reservations',
      my_bookings_desc: 'Manage your active reservations, view payment receipts, or initiate eligible cancellations.',
      booking_ref: 'Booking #',
      txn_ref: 'Transaction Ref',
      booking_type_hotel: 'Hotel Stay',
      booking_type_tour: 'Egyptian Tour',
      status_confirmed: 'Confirmed',
      status_pending: 'Pending',
      status_cancelled: 'Cancelled',
      payment_paid: 'Paid',
      payment_unpaid: 'Unpaid',
      payment_refunded: 'Refunded',
      cancel_booking_btn: 'Cancel Reservation',
      no_bookings_found: 'You have no reservations recorded yet. Discover Egypt and book your next unforgettable trip!',
      confirm_cancel_title: 'Confirm Booking Cancellation',
      confirm_cancel_msg: 'Are you sure you want to cancel this booking? If check-in is at least 48 hours away, your payment will be refunded immediately and availability restored.',
      confirm_cancel_yes: 'Yes, Cancel & Refund',
      hours_before_checkin: 'Hours before check-in',

      // Admin Dashboard
      admin_panel_title: 'TERHAL Enterprise Management Console',
      admin_panel_subtitle: 'System oversight, live business KPIs, Egyptian catalog CRUD, and customer transactions.',
      kpi_revenue: 'Total Revenue',
      kpi_active_bookings: 'Active Bookings',
      kpi_total_customers: 'Registered Customers',
      kpi_available_rooms: 'Available Rooms',
      admin_tab_hotels: 'Hotels Management',
      admin_tab_rooms: 'Rooms Management',
      admin_tab_tours: 'Tours Management',
      admin_tab_bookings: 'Customer Bookings',
      admin_tab_payments: 'Payment Audits',
      admin_tab_users: 'Registered Users',

      // Admin Actions & CRUD
      btn_add_hotel: '+ Add Egyptian Hotel',
      btn_add_room: '+ Add Room / Suite',
      btn_add_tour: '+ Add Tour Package',
      action_edit: 'Edit',
      action_delete: 'Delete',
      action_toggle_avail: 'Toggle Status',
      th_id: 'ID',
      th_name: 'Name / Title',
      th_city: 'Destination',
      th_rating: 'Rating',
      th_rooms: 'Rooms',
      th_actions: 'Actions',
      th_type: 'Room Type',
      th_price: 'Price',
      th_capacity: 'Capacity',
      th_status: 'Status',
      th_hotel: 'Hotel',
      th_duration: 'Duration',
      th_seats: 'Seats',
      th_customer: 'Customer',
      th_dates: 'Dates',
      th_total: 'Total',
      th_payment: 'Payment',
      th_method: 'Method',
      th_txn: 'Ref #',
      th_phone: 'Phone',
      th_role: 'Role',
      th_joined: 'Joined',

      // Auth Page
      auth_signin_tab: 'Sign In to Account',
      auth_signup_tab: 'Create New Account',
      auth_email: 'Email Address',
      auth_password: 'Password',
      auth_fullname: 'Full Name',
      auth_phone: 'Phone Number',
      auth_role_label: 'Account Role',
      auth_role_customer: 'Customer (Guest)',
      auth_role_admin: 'Administrator',
      auth_signin_btn: 'Sign In',
      auth_signup_btn: 'Register Account',
      demo_accounts_title: 'Instant Demo Credentials',
      demo_admin_btn: 'Fill Admin (admin@hotelvoyage.com)',
      demo_customer_btn: 'Fill Customer (customer@gmail.com)',

      // Common & Alerts
      loading: 'Loading Egyptian catalog...',
      success: 'Operation completed successfully.',
      error: 'An error occurred. Please try again.',
      delete_confirm: 'Are you sure you want to permanently delete this item?',

      // Enterprise Extensions: Promo, Reviews, Audit, Voucher, BI
      promo_code_label: 'Promo Code',
      apply_promo_btn: 'Apply Code',
      promo_discount_label: 'Promo Discount',
      promo_enter_code: 'Please enter a promo code first',
      promo_applied_success: 'Promo code applied successfully',
      promo_invalid: 'Invalid or expired promo code',
      view_voucher_btn: 'View / Print E-Voucher',
      reviews_btn_text: 'Reviews',
      reviews_modal_title: 'Verified Guest Reviews',
      write_review_title: 'Share Your Verified Review',
      review_rating_label: 'Your Rating:',
      submit_review_btn: 'Publish Verified Review',
      guest_reviews_list_title: 'Guest & Traveler Reviews',
      admin_tab_promos: 'Promo Codes',
      admin_tab_audit: 'Audit Trail',
      btn_add_promo: '+ Add New Promo Code',
      bi_analytics_title: 'Strategic BI Analytics & Decision Support (DSS)',
      bi_analytics_subtitle: 'Destination revenue breakdown, operational splits, and occupancy indicators',
      refresh_bi_btn: 'Refresh BI Charts',
      chart_dest_revenue_title: 'Egyptian Destinations Revenue ($)',
      chart_dest_revenue_subtitle: 'Revenue generated across Cairo, Red Sea, Upper Egypt & Siwa',
      chart_bookings_split_title: 'Operational Split (Hotels vs Tours)',
      chart_bookings_split_subtitle: 'Hotel stays vs guided experiences ratio and cancellations',

      // Hero & Floating Search Card Redesign
      hero_badge_pill: "Your Smart Gateway to Egypt's Premier Hotels & Curated Expeditions",
      hero_headline_part1: 'Your Ideal Stay..',
      hero_headline_part2: 'Unforgettable Journeys',
      hero_subtitle_new: 'Discover handpicked luxury hotels, coastal resorts, Nile cruises, and desert safari experiences across Egypt — booked in minutes at the best rates.',
      tab_hotels_pill: 'Hotels & Resorts',
      tab_tours_pill: 'Tours & Experiences',
      search_city_label: 'Destination / City',
      check_in_date_short: 'Check-in Date',
      check_out_date_short: 'Check-out Date',
      tour_date_short: 'Tour Date',
      travelers_count_label: 'Travelers',
      search_stays_cta: '🔍 Search Stays',
      search_tours_cta: '🔍 Search Tours',
      search_cta_now: 'Search',
      more_filters_btn: 'More Filters',
      reset_filters_btn: 'Reset',
      trending_label: 'Trending:',
      dest_cairo_short: 'Cairo',
      dest_sharm_short: 'Sharm El Sheikh',
      dest_hurghada_short: 'Hurghada',
      dest_luxor_aswan_short: 'Luxor & Aswan',
      dest_alex_short: 'Alexandria',
      dest_siwa_safari: 'Siwa Oasis',
      dest_all_short: 'All Egypt',

      // Pure Localized Select Options
      rating_all: 'All Ratings',
      rating_45: '4.5+ ★ Luxury',
      rating_40: '4.0+ ★ Exceptional',
      rating_35: '3.5+ ★ Great',
      dest_all_select: 'All Egypt (All Destinations)',
      dest_cairo_select: 'Cairo & Giza',
      dest_sharm_select: 'Sharm El Sheikh',
      dest_hurghada_select: 'Hurghada & El Gouna',
      dest_luxor_select: 'Luxor & Aswan',
      dest_alex_select: 'Alexandria',
      dest_siwa_select: 'Siwa Oasis',
      guests_1: '1 Guest',
      guests_2: '2 Guests',
      guests_3: '3 Guests',
      guests_4_plus: '4+ Guests',
      starts_from: 'Starts from',
      seats_sold_out: 'Sold Out',

      // Testimonials Section
      testimonials_title: '💬 What Our Guests Say',
      testimonials_subtitle: 'Genuine feedback from travelers who explored Egypt through Terhal',
      testimonial_1_quote: '"The Mena House pyramid view suite was breathtaking. Check-in was seamless, and the concierge arranged our desert sunset tour flawlessly."',
      testimonial_1_name: 'Ahmed Mansour',
      testimonial_1_stay: 'Cairo Heritage Stay • Mena House Resort',
      testimonial_2_quote: '"Our 5-day Nile cruise between Luxor and Aswan exceeded every expectation. Professional Egyptologist guide and wonderful service on board."',
      testimonial_2_name: 'Sarah El-Sayed',
      testimonial_2_stay: 'Luxor & Aswan Nile Cruise • 5 Nights',
      testimonial_3_quote: '"The private desert safari in Siwa Oasis and salt lake dive were the highlights of our trip. Terhal\'s instant voucher and booking protection gave us total peace of mind."',
      testimonial_3_name: 'Omar Khaled',
      testimonial_3_stay: 'Siwa Oasis & Salt Lakes • Safari Experience',

      // Value Proposition Section
      why_choose_title: '✨ Why Travelers Choose Terhal',
      why_choose_subtitle: 'Enterprise reliability, curated local authenticity, and traveler-first guarantees',
      feature_1_title: 'Enterprise Data Security',
      feature_1_desc: 'Every transaction is protected by 256-bit SSL encryption, PCI-DSS payment compliance, and strict role-based access control.',
      feature_2_title: 'Flexible & Secure Checkout',
      feature_2_desc: 'Choose from credit cards, digital wallets, or Pay on Arrival. Instant printable E-Vouchers with QR verification.',
      feature_3_title: 'Transparent Cancellation',
      feature_3_desc: 'Enjoy free cancellation up to 48 hours before check-in with automated instant refunds and zero hidden charges.'
    },

    ar: {
      // Branding & Navbar
      brand_name: 'ترحال',
      brand_name_ar: 'ترحال',
      brand_tagline: 'منصة السياحة والفنادق الفاخرة في مصر',
      nav_home: 'الفنادق والإقامات',
      nav_tours: 'الرحلات والتجارب',
      nav_dashboard: 'حجوزاتي',
      nav_admin: 'لوحة الإدارة',
      nav_login: 'تسجيل الدخول',
      nav_signin: 'تسجيل الدخول',
      nav_signup: 'إنشاء حساب',
      nav_logout: 'تسجيل الخروج',
      badge_admin: 'مسؤول',
      user_system_admin: 'مدير النظام',
      welcome_user: 'مرحباً',

      // Hero Section
      hero_badge: '🇪🇬 روائع الضيافة والاستكشاف في مصر',
      hero_title: 'اكتشف سحر مصر: روائع الحضارة وشواطئ البحر الأحمر',
      hero_subtitle: 'فنادق ومنتجعات نيلية وساحلية فاخرة، وأجنحة مطلة على الأهرامات، ورحلات غوص وسفاري استثنائية في أرجاء مصر.',
      tab_hotels: 'الفنادق والمنتجعات النيلية',
      tab_tours: 'الرحلات السياحية والسفاري',

      // Quick Destination Filter Pills
      dest_all: 'كل مصر',
      dest_cairo: 'القاهرة والجيزة',
      dest_sharm: 'شرم الشيخ',
      dest_hurghada: 'الغردقة والجونة',
      dest_luxor: 'الأقصر',
      dest_aswan: 'أسوان',
      dest_alex: 'الإسكندرية',
      dest_siwa: 'واحة سيوة',

      // Filters
      filter_city: 'المدينة / الوجهة',
      filter_city_all: 'جميع الوجهات المصرية',
      filter_price_max: 'أقصى سعر لليلة / للشخص',
      filter_rating: 'التقييم الأدنى',
      filter_rating_all: 'جميع التقييمات',
      filter_capacity: 'سعة الأفراد',
      filter_capacity_any: 'أي سعة',
      filter_duration: 'مدة الرحلة',
      filter_duration_any: 'أي مدة',
      filter_search_placeholder: 'ابحث باسم الفندق، الغرفة أو الرحلة...',
      filter_reset: 'إعادة تعيين الفلاتر',

      // Catalog View Header
      catalog_heading_hotels: 'الفنادق والمنتجعات المميزة',
      catalog_heading_tours: 'الرحلات الاستكشافية والتجارب',
      view_mode_1col: 'عرض بطاقة كاملة',
      view_mode_2col: 'عرض شبكة مصغرة',

      // Hotel & Room Cards
      per_night: '/ ليلة',
      per_person: '/ فرد',
      available_rooms: 'غرف متاحة',
      capacity_label: 'السعة',
      guests_unit: 'أفراد',
      days_unit: 'أيام',
      seats_left: 'مقاعد متبقية',
      view_rooms_btn: 'عرض الغرف والحجز',
      book_tour_btn: 'حجز التجربة السياحية',
      room_available: 'متاحة الآن',
      room_booked: 'محجوزة / غير متاحة',
      select_room_btn: 'اختيار وحجز',

      // Booking Modal & Live Calculator
      modal_book_title: 'تأكيد الحجز والدفع الآمن',
      check_in_date: 'تاريخ الوصول',
      check_out_date: 'تاريخ المغادرة',
      tour_start_date: 'تاريخ بدء الرحلة',
      tour_end_date: 'تاريخ نهاية الرحلة',
      guests_count: 'عدد النزلاء / المسافرين',
      payment_method: 'طريقة الدفع',
      pay_credit: 'بطاقة ائتمان / ميزة (Visa / Mastercard)',
      pay_apple: 'Apple Pay',
      pay_paypal: 'PayPal',
      pay_cash: 'الدفع عند الوصول للفندق',
      price_breakdown: 'تفاصيل واحتساب السعر',
      base_rate: 'السعر الأساسي',
      duration_label: 'المدة',
      subtotal_label: 'المجموع الفرعي',
      tourism_tax: 'الضريبة السياحية وضريبة القيمة المضافة (10%)',
      total_price: 'المبلغ الإجمالي المستحق',
      currency_symbol: 'ج.م',
      confirm_booking_btn: 'تأكيد الحجز والدفع الآمن',
      cancel_btn: 'إلغاء',
      close_btn: 'إغلاق',

      // Policy & Notices
      cancellation_policy_notice: 'سياسة الإلغاء المجاني قبل 48 ساعة: يمكنك إلغاء الحجز واسترداد المبلغ بالكامل حتى 48 ساعة قبل موعد تسجيل الوصول.',
      cancellation_policy_strict: 'الحجوزات الملغاة خلال أقل من 48 ساعة من الوصول غير قابلة للاسترداد وفقاً لسياسة الفندق.',

      // Customer Dashboard
      my_bookings_title: 'سجل حجوزاتي وإقاماتي',
      my_bookings_desc: 'إدارة الحجوزات النشطة، والاطلاع على إيصالات الدفع، وإمكانية إلغاء الحجز المؤهل.',
      booking_ref: 'رقم الحجز #',
      txn_ref: 'الرقم المرجعي للدفع',
      booking_type_hotel: 'إقامة فندقية',
      booking_type_tour: 'رحلة استكشافية',
      status_confirmed: 'مؤكد',
      status_pending: 'قيد الانتظار',
      status_cancelled: 'ملغي',
      payment_paid: 'مدفوع',
      payment_unpaid: 'غير مدفوع',
      payment_refunded: 'مسترد',
      cancel_booking_btn: 'إلغاء الحجز والاسترداد',
      no_bookings_found: 'ليس لديك أي حجوزات حتى الآن. استكشف معالم مصر وابدأ حجز رحلتك القادمة!',
      confirm_cancel_title: 'تأكيد إلغاء الحجز',
      confirm_cancel_msg: 'هل أنت متأكد من رغبتك في إلغاء هذا الحجز؟ إذا كان موعد الوصول بعد أكثر من 48 ساعة، فسيتم استرداد المبلغ فوراً وإعادة إتاحة الغرفة/المقاعد.',
      confirm_cancel_yes: 'نعم، قم بالإلغاء والاسترداد',
      hours_before_checkin: 'ساعات متبقية قبل الوصول',

      // Admin Dashboard
      admin_panel_title: 'لوحة التحكم الإدارية لمنصة ترحال',
      admin_panel_subtitle: 'مؤشرات الأداء المباشرة، إدارة الكتالوج السياحي والفندقي في مصر، ومتابعة العمليات.',
      kpi_revenue: 'إجمالي الإيرادات',
      kpi_active_bookings: 'الحجوزات النشطة',
      kpi_total_customers: 'العملاء المسجلين',
      kpi_available_rooms: 'الغرف الشاغرة',
      admin_tab_hotels: 'إدارة الفنادق',
      admin_tab_rooms: 'إدارة الغرف',
      admin_tab_tours: 'إدارة الرحلات',
      admin_tab_bookings: 'حجوزات العملاء',
      admin_tab_payments: 'مراجعة المدفوعات',
      admin_tab_users: 'العملاء والمستخدمين',

      // Admin Actions & CRUD
      btn_add_hotel: '+ إضافة فندق مصري',
      btn_add_room: '+ إضافة غرفة / جناح',
      btn_add_tour: '+ إضافة برنامج سياحي',
      action_edit: 'تعديل',
      action_delete: 'حذف',
      action_toggle_avail: 'تغيير الحالة',
      th_id: 'المعرف',
      th_name: 'الاسم / العنوان',
      th_city: 'الوجهة',
      th_rating: 'التقييم',
      th_rooms: 'الغرف',
      th_actions: 'الإجراءات',
      th_type: 'نوع الغرفة',
      th_price: 'السعر',
      th_capacity: 'السعة',
      th_status: 'الحالة',
      th_hotel: 'الفندق',
      th_duration: 'المدة',
      th_seats: 'المقاعد',
      th_customer: 'العميل',
      th_dates: 'التواريخ',
      th_total: 'الإجمالي',
      th_payment: 'الدفع',
      th_method: 'الطريقة',
      th_txn: 'رقم المعاملة',
      th_phone: 'الهاتف',
      th_role: 'الدور',
      th_joined: 'تاريخ التسجيل',

      // Auth Page
      auth_signin_tab: 'تسجيل الدخول إلى حسابك',
      auth_signup_tab: 'إنشاء حساب جديد',
      auth_email: 'البريد الإلكتروني',
      auth_password: 'كلمة المرور',
      auth_fullname: 'الاسم بالكامل',
      auth_phone: 'رقم الهاتف',
      auth_role_label: 'نوع الحساب',
      auth_role_customer: 'عميل / نزيل',
      auth_role_admin: 'مدير نظام',
      auth_signin_btn: 'دخول الحساب',
      auth_signup_btn: 'تسجيل الحساب',
      demo_accounts_title: 'بيانات حسابات تجريبية سريعة',
      demo_admin_btn: 'ملء بيانات المدير (admin@hotelvoyage.com)',
      demo_customer_btn: 'ملء بيانات العميل (customer@gmail.com)',

      // Common & Alerts
      loading: 'جاري تحميل الكتالوج المصري...',
      success: 'تمت العملية بنجاح.',
      error: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
      delete_confirm: 'هل أنت متأكد من رغبتك في حذف هذا العنصر نهائياً؟',

      // Enterprise Extensions: Promo, Reviews, Audit, Voucher, BI
      promo_code_label: 'كود الخصم (Promo Code)',
      apply_promo_btn: 'تطبيق الخصم',
      promo_discount_label: 'خصم الكود الترويجي',
      promo_enter_code: 'يرجى إدخال كود الخصم أولاً',
      promo_applied_success: 'تم تفعيل كود الخصم بنجاح',
      promo_invalid: 'كود الخصم غير صالح أو منتهي الصلاحية',
      view_voucher_btn: 'عرض / طباعة الفاتورة',
      reviews_btn_text: 'التقييمات',
      reviews_modal_title: 'تقييمات النزلاء الموثقة',
      write_review_title: 'أضف تقييمك الموثق',
      review_rating_label: 'تقييمك:',
      submit_review_btn: 'نشر التقييم الموثق',
      guest_reviews_list_title: 'آراء المسافرين والنزلاء',
      admin_tab_promos: 'أكواد الخصم',
      admin_tab_audit: 'سجل الرقابة والتدقيق',
      btn_add_promo: '+ إضافة كود خصم جديد',
      bi_analytics_title: 'لوحة التحليلات الاستراتيجية ودعم القرار (BI & DSS)',
      bi_analytics_subtitle: 'مؤشرات الإيرادات حسب الوجهات المصرية وتوزيع الحجوزات ونسب الإشغال',
      refresh_bi_btn: 'تحديث الرسوم البيانية',
      chart_dest_revenue_title: 'إيرادات الوجهات السياحية المصرية ($)',
      chart_dest_revenue_subtitle: 'مقارنة الإيرادات المحققة في القاهرة، البحر الأحمر، الصعيد، وسيوة',
      chart_bookings_split_title: 'توزيع العمليات التشغيلية (Hotels vs Tours)',
      chart_bookings_split_subtitle: 'نسبة حجوزات الفنادق مقابل الرحلات وحالات التأكيد والإلغاء',

      // Hero & Floating Search Card Redesign
      hero_badge_pill: 'بوابتك الذكية لأرقى فنادق مصر والرحلات السياحية المختارة',
      hero_headline_part1: 'إقامتك المثالية..',
      hero_headline_part2: 'رحلات لا تُنسى',
      hero_subtitle_new: 'اكتشف فنادق فاخرة، منتجعات ساحلية، رحلات نيلية، وتجارب سفاري صحراوية استثنائية في أرجاء مصر — احجز في دقائق بأفضل الأسعار.',
      tab_hotels_pill: 'الفنادق والمنتجعات',
      tab_tours_pill: 'الرحلات والتجارب',
      search_city_label: 'الوجهة / المدينة',
      check_in_date_short: 'تاريخ الوصول',
      check_out_date_short: 'تاريخ المغادرة',
      tour_date_short: 'تاريخ الرحلة',
      travelers_count_label: 'عدد المسافرين',
      search_stays_cta: '🔍 ابحث عن إقامة',
      search_tours_cta: '🔍 ابحث عن رحلة',
      search_cta_now: 'ابحث الآن',
      more_filters_btn: 'فلاتر متقدمة',
      reset_filters_btn: 'إعادة ضبط',
      trending_label: 'الوجهات الرائجة:',
      dest_cairo_short: 'القاهرة',
      dest_sharm_short: 'شرم الشيخ',
      dest_hurghada_short: 'الغردقة',
      dest_luxor_aswan_short: 'الأقصر وأسوان',
      dest_alex_short: 'الإسكندرية',
      dest_siwa_safari: 'واحة سيوة',
      dest_all_short: 'كل مصر',

      // Pure Localized Select Options
      rating_all: 'جميع التقييمات',
      rating_45: '4.5+ ★ فائق الفخامة',
      rating_40: '4.0+ ★ استثنائي',
      rating_35: '3.5+ ★ رائع جداً',
      dest_all_select: 'كل مصر (جميع الوجهات)',
      dest_cairo_select: 'القاهرة والجيزة',
      dest_sharm_select: 'شرم الشيخ',
      dest_hurghada_select: 'الغردقة والجونة',
      dest_luxor_select: 'الأقصر وأسوان',
      dest_alex_select: 'الإسكندرية',
      dest_siwa_select: 'واحة سيوة',
      guests_1: '1 ضيف',
      guests_2: '2 ضيوف',
      guests_3: '3 ضيوف',
      guests_4_plus: '4+ ضيوف',
      starts_from: 'يبدأ من',
      seats_sold_out: 'اكتملت المقاعد',

      // Testimonials Section
      testimonials_title: '💬 ماذا يقول ضيوفنا',
      testimonials_subtitle: 'آراء حقيقية وموثقة من مسافرين عاشوا سحر مصر مع ترحال',
      testimonial_1_quote: '"الإقامة في جناح مينا هاوس المطل على الأهرامات كانت خيالية. إنهاء إجراءات الحجز كان سريعاً وفورياً، وترتيب جولة الغروب كان في قمة الاحترافية."',
      testimonial_1_name: 'أحمد منصور',
      testimonial_1_stay: 'إقامة تراثية بالقاهرة • منتجع مينا هاوس',
      testimonial_2_quote: '"رحلة النايل كروز بين الأقصر وأسوان لمدة 5 ليال فاقت كل التوقعات. مرشد سياحي متمكن وخدمة خمس نجوم على متن الباخرة النيلية."',
      testimonial_2_name: 'سارة السيد',
      testimonial_2_stay: 'نايل كروز الأقصر وأسوان • 5 ليال',
      testimonial_3_quote: '"رحلة السفاري الخاصة في واحة سيوة والسباحة في بحيرات الملح كانت أروع تجربة في حياتي. الفاتورة الفورية وضمان الحجز منحانا راحة بال تامة."',
      testimonial_3_name: 'عمر خالد',
      testimonial_3_stay: 'سفاري واحة سيوة والبحيرات • تجربة استكشافية',

      // Value Proposition Section
      why_choose_title: '✨ لماذا يختار المسافرون ترحال',
      why_choose_subtitle: 'موثوقية مؤسسية، أصالة مصرية مختارة، وضمانات حقيقية للمسافرين',
      feature_1_title: 'أمان بيانات مؤسسي فائق',
      feature_1_desc: 'حماية كاملة لكافة العمليات بتشفير 256-bit SSL، وتوافق تام مع معايير الدفع الآمن PCI-DSS وصلاحيات دخول مشددة.',
      feature_2_title: 'طرق دفع مرنة وآمنة',
      feature_2_desc: 'خيارات متعددة تشمل البطاقات البنكية، المحافظ الإلكترونية، أو الدفع عند الوصول، مع فاتورة إلكترونية فورية قابلة للطباعة برمز QR.',
      feature_3_title: 'سياسة إلغاء شفافة',
      feature_3_desc: 'إلغاء مجاني حتى 48 ساعة قبل موعد الوصول مع استرداد مالي فوري وتلقائي وبدون أي رسوم خفية.'
    }
  };

  const listeners = [];

  function getLanguage() {
    return localStorage.getItem(LANG_KEY) || 'ar'; // Default to Arabic for Egyptian brand or preserved
  }

  function setLanguage(lang) {
    if (!translations[lang]) lang = 'ar';
    localStorage.setItem(LANG_KEY, lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    // Update document title dynamically
    document.title = lang === 'ar' 
      ? 'ترحال | منصة إدارة الفنادق والرحلات السياحية في مصر'
      : 'TERHAL | Hotel & Tourism Management System';

    // Update brand text in logos
    document.querySelectorAll('.brand-text').forEach(el => {
      el.textContent = lang === 'ar' ? 'ترحال' : 'TERHAL';
    });

    // Update all static i18n text tags
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[lang] && translations[lang][key]) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          el.placeholder = translations[lang][key];
        } else {
          el.textContent = translations[lang][key];
        }
      }
    });

    // Update lang button text
    document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
      btn.textContent = lang === 'ar' ? 'English (EN)' : 'العربية (AR)';
    });

    // Trigger registered subscribers
    listeners.forEach(cb => {
      try { cb(lang); } catch (e) { console.error('i18n listener error:', e); }
    });
  }

  function toggleLanguage() {
    const current = getLanguage();
    setLanguage(current === 'ar' ? 'en' : 'ar');
  }

  function t(key) {
    const lang = getLanguage();
    return (translations[lang] && translations[lang][key]) || key;
  }

  function getLocalized(obj, field) {
    if (!obj) return '';
    const lang = getLanguage();
    const localizedKey = `${field}_${lang}`;
    if (obj[localizedKey] !== undefined && obj[localizedKey] !== null && obj[localizedKey] !== '') {
      return obj[localizedKey];
    }
    return obj[`${field}_ar`] || obj[`${field}_en`] || obj[field] || '';
  }

  function onLanguageChange(callback) {
    listeners.push(callback);
  }

  // Initialize immediately
  const initialLang = getLanguage();
  document.addEventListener('DOMContentLoaded', () => {
    setLanguage(initialLang);
    document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
      btn.addEventListener('click', toggleLanguage);
    });
  });

  function formatPrice(amount, showDecimals = false) {
    if (amount === undefined || amount === null || isNaN(amount)) {
      return (getLanguage() === 'ar') ? '0 ج.م' : '0 EGP';
    }
    const num = Number(amount);
    const hasDecimals = showDecimals || (num % 1 !== 0);
    const formatted = num.toLocaleString('en-US', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2
    });
    return (getLanguage() === 'ar') ? `${formatted} ج.م` : `${formatted} EGP`;
  }

  window.formatPrice = formatPrice;

  window.I18n = {
    get: getLanguage,
    set: setLanguage,
    toggle: toggleLanguage,
    t: t,
    getLocalized: getLocalized,
    formatPrice: formatPrice,
    currency: () => (getLanguage() === 'ar' ? 'ج.م' : 'EGP'),
    onChange: onLanguageChange
  };
})();
