/**
 * API Client & Toast Notification Utility (api.js)
 * Centralized fetch handler with JWT authorization, UI notifications,
 * and transparent client-side fallback when backend server is offline or opened via file://.
 */

(function () {
  const BASE_URL = '';

  // Seeded Fallback Database for Offline & file:// Execution
  const MOCK_DB = {
    hotels: [
      {
        id: 1,
        name_en: 'Mena Horizon Pyramids Resort',
        name_ar: 'منتجع مينا هورايزون بيراميدز',
        city_en: 'Cairo',
        city_ar: 'القاهرة',
        description_en: 'Legendary resort nestled right opposite the Great Pyramids of Giza, featuring lush historical gardens and sunset view infinity pools.',
        description_ar: 'منتجع أسطوري فاخر يقع قبالة أهرامات الجيزة الخالدة مباشرة، يضم حدائق ملكية غنّاء ومسابح بانورامية وإطلالات ساحرة على غروب الشمس.',
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
        rooms: [
          {
            id: 1,
            hotel_id: 1,
            room_type_en: 'Pyramids View Royal King Suite',
            room_type_ar: 'الجناح الملكي كينغ بإطلالة الأهرامات',
            price_per_night: 7800,
            capacity: 2,
            amenities: 'Full Pyramids Panorama, Private Balcony, Marble Bath, High-speed WiFi, 24/7 Butler',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80'
          },
          {
            id: 2,
            hotel_id: 1,
            room_type_en: 'Grand Heritage Garden Deluxe',
            room_type_ar: 'غرفة ديلوكس بإطلالة الحدائق الملكية',
            price_per_night: 3800,
            capacity: 3,
            amenities: 'Terrace to Gardens, King Bed, Espresso Bar, Luxury Egyptian Cotton Linens',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80'
          }
        ]
      },
      {
        id: 2,
        name_en: 'Nile Jewel Boutique Hotel',
        name_ar: 'فندق جوهرة النيل البوتيكي',
        city_en: 'Cairo',
        city_ar: 'القاهرة',
        description_en: 'Exclusive Nile-front boutique hotel in prestigious Zamalek, offering private river terraces, art-deco suites, and gourmet Egyptian fusion dining.',
        description_ar: 'فندق بوتيكي راقٍ مطل مباشرة على نهر النيل في حي الزمالك العريق، يوفر شرفات خاصة على النهر وأجنحة أنيقة ومطاعم استثنائية.',
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
        rooms: [
          {
            id: 3,
            hotel_id: 2,
            room_type_en: 'Superior Nile Terrace Suite',
            room_type_ar: 'جناح سوبيريور بتراس على النيل',
            price_per_night: 4500,
            capacity: 2,
            amenities: 'Panoramic River View, Deep Soaking Tub, Smart TV, Sunset Lounge Access',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80'
          },
          {
            id: 4,
            hotel_id: 2,
            room_type_en: 'Zamalek Executive Twin',
            room_type_ar: 'غرفة الزمالك التنفيذية توأم',
            price_per_night: 2200,
            capacity: 2,
            amenities: 'City & Nile Side View, Workstation, High-speed Fiber WiFi, Artisanal Minibar',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80'
          }
        ]
      },
      {
        id: 3,
        name_en: 'Coral Bay Sharm Resort & Spa',
        name_ar: 'منتجع خليج المرجان وسبا شرم الشيخ',
        city_en: 'Sharm El Sheikh',
        city_ar: 'شرم الشيخ',
        description_en: 'Tropical Red Sea sanctuary boasting pristine private coral reefs, multi-tier infinity pools, certified PADI diving center, and sea-view villas.',
        description_ar: 'ملاذ استوائي خلاب على ساحل البحر الأحمر يضم حيداً مرجانياً خاصاً، ومسابح لامتناهية متدرجة، ومركز غوص معتمد وفيلات مطلة على البحر.',
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
        rooms: [
          {
            id: 5,
            hotel_id: 3,
            room_type_en: 'Overwater Beachfront Villa',
            room_type_ar: 'فيلا شاطئية بإطلالة بحرية مباشرة',
            price_per_night: 8500,
            capacity: 4,
            amenities: 'Direct Beach Access, Private Plunge Pool, Dive Gear Storage, Sunset Deck',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80'
          },
          {
            id: 6,
            hotel_id: 3,
            room_type_en: 'Coral Reef Deluxe King',
            room_type_ar: 'غرفة ديلوكس كينغ مطلة على الشعاب',
            price_per_night: 3600,
            capacity: 2,
            amenities: 'Red Sea Balcony, Jacuzzi, Snorkeling Passes, Complimentary Buffet Breakfast',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80'
          }
        ]
      },
      {
        id: 4,
        name_en: 'El Gouna Azure Lagoon Hotel',
        name_ar: 'فندق لاجون الجونة الفيروزي',
        city_en: 'Hurghada',
        city_ar: 'الغردقة',
        description_en: 'Chic waterfront oasis set across sparkling turquoise lagoons in El Gouna, with direct kitesurfing beach access, marina golf, and yacht berths.',
        description_ar: 'واحة مائية عصرية وسط بحيرات الجونة الفيروزية الساحرة، مع شاطئ خاص لرياضة الكايت سيرف، ونادي جولف، ومارينا لليخوت.',
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
        rooms: [
          {
            id: 7,
            hotel_id: 4,
            room_type_en: 'Lagoon Waterfront Executive Suite',
            room_type_ar: 'جناح تنفيذي مباشر على بحيرة الجونة',
            price_per_night: 6800,
            capacity: 3,
            amenities: 'Private Jetty to Lagoon, Sunbeds, Nespresso Machine, Marina Shuttle Service',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80'
          }
        ]
      },
      {
        id: 5,
        name_en: 'Karnak Royal Nile Palace',
        name_ar: 'قصر الكرنك الملكي على النيل',
        city_en: 'Luxor',
        city_ar: 'الأقصر',
        description_en: 'Palatial historic sanctuary situated on the eastern bank of the Nile overlooking the Valley of the Kings, surrounded by ancient palm groves.',
        description_ar: 'صرح ملكي تاريخي مهيب على الضفة الشرقية لنهر النيل مواجهاً لوادي الملوك، تحيط به بساتين النخيل والآثار المصرية القديمة.',
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
        rooms: [
          {
            id: 8,
            hotel_id: 5,
            room_type_en: 'Pharaoh Historic Nile Grand Suite',
            room_type_ar: 'الجناح التاريخي الفاخر بإطلالة النيل الخالد',
            price_per_night: 7200,
            capacity: 2,
            amenities: 'Antiques Furnished, Private Terrace on Nile, Champagne Welcome, Valet Service',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80'
          }
        ]
      },
      {
        id: 6,
        name_en: 'Nubian Sunset Heritage Resort',
        name_ar: 'منتجع غروب النوبة التراثي أسوان',
        city_en: 'Aswan',
        city_ar: 'أسوان',
        description_en: 'Authentic colorful Nubian architecture perched atop granite cliffs on Elephantine Island, offering felucca sailings and panoramic sunset views.',
        description_ar: 'عمارة نوبية أصيلة نابضة بالألوان فوق الصخور الجرانيتية بجزيرة إلفنتين بأسوان، تتيح جولات الفلوكة النيلية وإطلالات ساحرة على الغروب.',
        rating: 4.7,
        image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        rooms: [
          {
            id: 9,
            hotel_id: 6,
            room_type_en: 'Elephantine Nile View Chalet',
            room_type_ar: 'شاليه جزيرة إلفنتين بإطلالة نيلية بانورامية',
            price_per_night: 2400,
            capacity: 3,
            amenities: 'Handmade Nubian Textiles, River Hammock, Sunset Terrace, Local Herb Garden',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80'
          }
        ]
      },
      {
        id: 7,
        name_en: 'Stanley Bay Mediterranean Hotel',
        name_ar: 'فندق خليج ستانلي المتوسطي',
        city_en: 'Alexandria',
        city_ar: 'الإسكندرية',
        description_en: 'Premier seafront icon overlooking the celebrated Stanley Bridge and Mediterranean coastline, featuring private cabins and seafood terraces.',
        description_ar: 'أيقونة ساحلية بإطلالة مباشرة على كوبري ستانلي الشهير وكورنيش البحر الأبيض المتوسط، تضم كبائن شاطئية وتراسات مأكولات بحرية فاخرة.',
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
        rooms: [
          {
            id: 10,
            hotel_id: 7,
            room_type_en: 'Mediterranean View Executive King',
            room_type_ar: 'غرفة كينغ تنفيذية بإطلالة البحر الأبيض',
            price_per_night: 3400,
            capacity: 2,
            amenities: 'Sea View Balcony, Work Desk, Rain Shower, Free Minibar, Coastal Breakfast',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=900&q=80'
          }
        ]
      },
      {
        id: 8,
        name_en: 'Adrere Desert Eco-Lodge Siwa',
        name_ar: 'إيكو لودج أدرير الصحراوي سيوة',
        city_en: 'Siwa',
        city_ar: 'سيوة',
        description_en: 'World-renowned eco-lodge hand-built with salt rock and olive wood at the foot of the White Mountain, illuminated by beeswax candles under star-filled desert skies.',
        description_ar: 'إيكو لودج بيئي عالمي مشيّد يدويًا من صخور الملح وخشب الزيتون عند سفح الجبل الأبيض، تضيئه الشموع الطبيعية تحت نجوم الصحراء الخلابة.',
        rating: 4.9,
        image_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
        rooms: [
          {
            id: 11,
            hotel_id: 8,
            room_type_en: 'Desert Salt-Rock Stargazer Suite',
            room_type_ar: 'جناح صخور الملح الصحراوي لرصد النجوم',
            price_per_night: 2800,
            capacity: 2,
            amenities: 'Private Natural Spring Pool Access, Candlelight Dining, Desert Terrace, Stargazing Deck',
            is_available: 1,
            image_url: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80'
          }
        ]
      }
    ],
    tours: [
      {
        id: 1,
        title_en: 'Giza Pyramids, Sphinx & Grand Egyptian Museum Day Tour',
        title_ar: 'جولة أهرامات الجيزة وأبو الهول والمتحف المصري الكبير',
        destination_en: 'Cairo',
        destination_ar: 'القاهرة',
        duration_days: 1,
        price_per_person: 950,
        available_seats: 20,
        image_url: 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1000&q=80'
      },
      {
        id: 2,
        title_en: 'Luxor to Aswan 4-Day 5-Star Nile Cruise & Valley of Kings',
        title_ar: 'رحلة نايل كروز فاخرة 5 نجوم بين الأقصر وأسوان 4 أيام',
        destination_en: 'Luxor',
        destination_ar: 'الأقصر',
        duration_days: 4,
        price_per_person: 8800,
        available_seats: 18,
        image_url: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1000&q=80'
      },
      {
        id: 3,
        title_en: 'Ras Mohammed Snorkeling & White Island Luxury Yacht Trip',
        title_ar: 'رحلة يخت فاخرة والغطس في محمية رأس محمد والجزيرة البيضاء',
        destination_en: 'Sharm El Sheikh',
        destination_ar: 'شرم الشيخ',
        duration_days: 1,
        price_per_person: 1250,
        available_seats: 24,
        image_url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1000&q=80'
      },
      {
        id: 4,
        title_en: 'Siwa Oasis Salt Lakes & Great Sand Sea 4x4 Safari',
        title_ar: 'سفاري بحر الرمال الأعظم وبحيرات الملح والينابيع في سيوة',
        destination_en: 'Siwa',
        destination_ar: 'سيوة',
        duration_days: 3,
        price_per_person: 2200,
        available_seats: 12,
        image_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1000&q=80'
      },
      {
        id: 5,
        title_en: 'Aswan Nubian Village, Philae Temple & Felucca Sunset Sailing',
        title_ar: 'جولة القرية النوبية ومعبد فيلة وغروب الفلوكة في أسوان',
        destination_en: 'Aswan',
        destination_ar: 'أسوان',
        duration_days: 1,
        price_per_person: 850,
        available_seats: 16,
        image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80'
      },
      {
        id: 6,
        title_en: 'Alexandria Citadel of Qaitbay, Library & Coastal Heritage Walk',
        title_ar: 'جولة قلعة قايتباي ومكتبة الإسكندرية التراثية وكورنيش البحر',
        destination_en: 'Alexandria',
        destination_ar: 'الإسكندرية',
        duration_days: 1,
        price_per_person: 750,
        available_seats: 15,
        image_url: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1000&q=80'
      }
    ],
    promos: {
      'TERHAL15': 15,
      'EGYPT20': 20,
      'SUMMER10': 10
    },
    reviews: [
      {
        id: 1,
        reviewer_name: 'د. ياسمين الشريف',
        rating: 5,
        comment: 'إقامة أسطورية أمام الأهرامات مباشرة! الخدمة فندقية عالمية والتنظيم ممتاز.',
        item_type: 'hotel',
        item_name_ar: 'منتجع مينا هورايزون بيراميدز',
        item_name_en: 'Mena Horizon Pyramids Resort'
      },
      {
        id: 2,
        reviewer_name: 'Eng. Tamer Refaat',
        rating: 5,
        comment: 'The Nile cruise from Luxor to Aswan was breath-taking! Authentic hospitality and spotless organization.',
        item_type: 'tour',
        item_name_ar: 'نايل كروز الأقصر وأسوان',
        item_name_en: 'Luxor to Aswan 5-Star Nile Cruise'
      },
      {
        id: 3,
        reviewer_name: 'سارة عبد الله',
        rating: 5,
        comment: 'رحلة الغطس في رأس محمد كانت تجربة من الخيال! الشعاب المرجانية واليخت نظيف جداً.',
        item_type: 'tour',
        item_name_ar: 'محمية رأس محمد والجزيرة البيضاء',
        item_name_en: 'Ras Mohammed Snorkeling Yacht'
      }
    ]
  };

  function getAuthHeader() {
    const token = localStorage.getItem('voyage_token') || localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  // Client-Side Offline Router & Mock Engine
  function handleOfflineMock(endpoint, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const [pathPart, queryPart] = endpoint.split('?');
    const params = new URLSearchParams(queryPart || '');

    // Parse Body
    let body = {};
    if (options.body) {
      try { body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body; } catch (e) {}
    }

    // 1. GET /api/hotels
    if (pathPart === '/api/hotels' && method === 'GET') {
      let filtered = [...MOCK_DB.hotels];
      const city = params.get('city');
      const search = (params.get('search') || '').toLowerCase();
      const rating = parseFloat(params.get('rating'));
      const maxPrice = parseFloat(params.get('max_price'));
      const capacity = parseInt(params.get('capacity'));

      if (city) {
        filtered = filtered.filter(h => h.city_en.toLowerCase() === city.toLowerCase() || h.city_ar === city);
      }
      if (search) {
        filtered = filtered.filter(h => 
          h.name_en.toLowerCase().includes(search) || 
          h.name_ar.includes(search) ||
          h.description_en.toLowerCase().includes(search) ||
          h.description_ar.includes(search)
        );
      }
      if (!isNaN(rating)) {
        filtered = filtered.filter(h => h.rating >= rating);
      }
      if (!isNaN(maxPrice)) {
        filtered = filtered.filter(h => h.rooms.some(r => r.price_per_night <= maxPrice));
      }
      if (!isNaN(capacity)) {
        filtered = filtered.filter(h => h.rooms.some(r => r.capacity >= capacity));
      }

      return Promise.resolve({ success: true, count: filtered.length, data: filtered });
    }

    // 2. GET /api/tours
    if (pathPart === '/api/tours' && method === 'GET') {
      let filtered = [...MOCK_DB.tours];
      const destination = params.get('destination') || params.get('city');
      const search = (params.get('search') || '').toLowerCase();
      const maxPrice = parseFloat(params.get('max_price'));

      if (destination) {
        filtered = filtered.filter(t => t.destination_en.toLowerCase() === destination.toLowerCase() || t.destination_ar === destination);
      }
      if (search) {
        filtered = filtered.filter(t => 
          t.title_en.toLowerCase().includes(search) || 
          t.title_ar.includes(search)
        );
      }
      if (!isNaN(maxPrice)) {
        filtered = filtered.filter(t => t.price_per_person <= maxPrice);
      }

      return Promise.resolve({ success: true, count: filtered.length, data: filtered });
    }

    // 3. GET /api/rooms/available
    if (pathPart === '/api/rooms/available' && method === 'GET') {
      const allRooms = [];
      MOCK_DB.hotels.forEach(h => {
        h.rooms.forEach(r => {
          allRooms.push({ ...r, hotel_name_en: h.name_en, hotel_name_ar: h.name_ar, city_en: h.city_en, city_ar: h.city_ar });
        });
      });
      return Promise.resolve({ success: true, count: allRooms.length, data: allRooms });
    }

    // 4. POST /api/promo-codes/validate
    if (pathPart === '/api/promo-codes/validate' && method === 'POST') {
      const code = (body.code || '').trim().toUpperCase();
      if (MOCK_DB.promos[code]) {
        return Promise.resolve({
          success: true,
          code: code,
          discount_percent: MOCK_DB.promos[code],
          message: `Promo code ${code} applied successfully! (${MOCK_DB.promos[code]}% discount)`
        });
      }
      return Promise.reject(new Error('Invalid or expired promotional code.'));
    }

    // 5. POST /api/bookings/calculate
    if (pathPart === '/api/bookings/calculate' && method === 'POST') {
      const itemType = body.item_type || 'hotel';
      const checkIn = new Date(body.check_in_date || Date.now());
      const checkOut = new Date(body.check_out_date || Date.now() + 86400000);
      const guests = parseInt(body.guests_count) || 1;
      const promoCode = (body.promo_code || '').trim().toUpperCase();

      let unitPrice = 180;
      let units = Math.max(1, Math.round((checkOut - checkIn) / (1000 * 60 * 60 * 24)));
      if (itemType === 'tour') {
        unitPrice = 85;
        units = guests;
      }

      const subtotal = unitPrice * units;
      const taxAmount = Math.round(subtotal * 0.10 * 100) / 100;
      let discountAmount = 0;
      let discountPercent = 0;

      if (MOCK_DB.promos[promoCode]) {
        discountPercent = MOCK_DB.promos[promoCode];
        discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
      }

      const total = Math.max(0, Math.round((subtotal + taxAmount - discountAmount) * 100) / 100);

      return Promise.resolve({
        success: true,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: discountAmount,
        discount_percent: discountPercent,
        total_amount: total,
        currency: 'USD'
      });
    }

    // 6. GET /api/reviews
    if (pathPart === '/api/reviews' && method === 'GET') {
      return Promise.resolve({ success: true, count: MOCK_DB.reviews.length, data: MOCK_DB.reviews });
    }

    // 7. POST /api/auth/login
    if (pathPart === '/api/auth/login' && method === 'POST') {
      const email = (body.email || '').toLowerCase().trim();
      if (email.includes('admin')) {
        const adminUser = { id: 1, full_name: 'System Administrator', email: 'admin@hotelvoyage.com', role: 'admin' };
        return Promise.resolve({ success: true, token: 'offline-admin-jwt-token-999', user: adminUser });
      }
      const customerUser = { id: 2, full_name: 'Karim El-Sayed', email: email || 'customer@gmail.com', role: 'customer' };
      return Promise.resolve({ success: true, token: 'offline-customer-jwt-token-888', user: customerUser });
    }

    // 8. POST /api/bookings
    if (pathPart === '/api/bookings' && method === 'POST') {
      const newBooking = {
        id: Date.now(),
        reference_id: `TRH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'confirmed',
        ...body,
        created_at: new Date().toISOString()
      };
      const existing = JSON.parse(localStorage.getItem('offline_bookings') || '[]');
      existing.unshift(newBooking);
      localStorage.setItem('offline_bookings', JSON.stringify(existing));
      return Promise.resolve({ success: true, message: 'Reservation confirmed successfully!', booking: newBooking });
    }

    // 9. GET /api/bookings
    if (pathPart === '/api/bookings' && method === 'GET') {
      const existing = JSON.parse(localStorage.getItem('offline_bookings') || '[]');
      return Promise.resolve({ success: true, count: existing.length, data: existing });
    }

    // 10. GET /api/admin/stats
    if (pathPart.includes('/api/admin/stats')) {
      return Promise.resolve({
        success: true,
        kpis: {
          total_revenue: 14850,
          active_bookings: 18,
          total_customers: 24,
          available_rooms: 9,
          total_rooms: 11
        }
      });
    }

    // Generic fallback for any other route
    return Promise.resolve({ success: true, data: [] });
  }

  async function request(endpoint, options = {}) {
    // If running from file:// protocol, immediately use offline fallback
    if (window.location.protocol === 'file:') {
      return handleOfflineMock(endpoint, options);
    }

    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
      ...(options.headers || {})
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 && !url.includes('/api/auth/login')) {
          localStorage.removeItem('voyage_token');
          localStorage.removeItem('voyage_user');
          if (window.location.pathname.includes('dashboard') || window.location.pathname.includes('admin')) {
            window.location.href = 'login.html';
          }
        }
        const error = new Error(data.message || `HTTP ${response.status}: Request failed`);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      // If server unreachable, transparently serve seeded mock data
      if (err.name === 'TypeError' || err.message.includes('fetch') || err.message.includes('NetworkError') || err.message.includes('Failed to fetch')) {
        console.warn(`[TERHAL Offline Mode] Backend server unreachable at ${endpoint}. Serving seeded client-side data.`);
        return handleOfflineMock(endpoint, options);
      }
      console.error(`API Error [${options.method || 'GET'} ${endpoint}]:`, err);
      throw err;
    }
  }

  const api = {
    get: (endpoint, params = {}) => {
      const query = new URLSearchParams(params).toString();
      const url = query ? `${endpoint}?${query}` : endpoint;
      return request(url, { method: 'GET' });
    },
    post: (endpoint, body = {}) => {
      return request(endpoint, {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    put: (endpoint, body = {}) => {
      return request(endpoint, {
        method: 'PUT',
        body: JSON.stringify(body)
      });
    },
    patch: (endpoint, body = {}) => {
      return request(endpoint, {
        method: 'PATCH',
        body: JSON.stringify(body)
      });
    },
    delete: (endpoint) => {
      return request(endpoint, { method: 'DELETE' });
    }
  };

  /**
   * Toast notification system
   */
  function showToast(message, type = 'info', duration = 4000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconHtml = type === 'success' 
      ? '<i data-lucide="check-circle-2" style="color:var(--success);"></i>' 
      : type === 'error' 
        ? '<i data-lucide="alert-circle" style="color:var(--danger);"></i>' 
        : '<i data-lucide="info" style="color:var(--primary);"></i>';
    toast.innerHTML = `<span style="display:inline-flex; align-items:center;">${iconHtml}</span> <span>${message}</span>`;

    container.appendChild(toast);
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  window.API = api;
  window.showToast = showToast;
})();
