/**
 * Seed Script (seed.js)
 * Populates realistic sample data for TERHAL (ترحال) Luxury Egyptian Hospitality & Tours.
 * Includes: Users, Hotels, Rooms, Tours, Bookings, Payments, Promo Codes, Reviews, and Audit Logs.
 */
const bcrypt = require('bcryptjs');
const db = require('../db');

function seed() {
  console.log('--- Starting TERHAL (ترحال) Enterprise Database Seeding ---');

  // Clear existing tables in correct referential order
  db.prepare('DELETE FROM audit_logs').run();
  db.prepare('DELETE FROM reviews').run();
  db.prepare('DELETE FROM promo_codes').run();
  db.prepare('DELETE FROM payments').run();
  db.prepare('DELETE FROM bookings').run();
  db.prepare('DELETE FROM rooms').run();
  db.prepare('DELETE FROM tours').run();
  db.prepare('DELETE FROM hotels').run();
  db.prepare('DELETE FROM users').run();
  console.log('Existing tables cleared for fresh enterprise seeding.');

  // 1. Seed Users (Admin & Customers)
  const salt = bcrypt.genSaltSync(10);
  const adminHash = bcrypt.hashSync('Admin@123456', salt);
  const customerHash = bcrypt.hashSync('Customer@123456', salt);

  const insertUser = db.prepare(`
    INSERT INTO users (full_name, email, password_hash, phone, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  const adminResult = insertUser.run(
    'System Administrator',
    'admin@hotelvoyage.com',
    adminHash,
    '+20 10 1234 5678',
    'admin'
  );

  const customerResult = insertUser.run(
    'Karim El-Sayed',
    'customer@gmail.com',
    customerHash,
    '+20 12 9876 5432',
    'customer'
  );

  const customer2Result = insertUser.run(
    'Nourhan Mansour',
    'sarah@outlook.com',
    customerHash,
    '+20 11 4567 8901',
    'customer'
  );

  console.log('✓ Seeded Users (1 Admin, 2 Egyptian Customers)');

  // 2. Seed Egyptian Luxury & Heritage Hotels
  const insertHotel = db.prepare(`
    INSERT INTO hotels (name_en, name_ar, city_en, city_ar, description_en, description_ar, rating, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const hotelsData = [
    {
      name_en: 'Mena Horizon Pyramids Resort',
      name_ar: 'منتجع مينا هورايزون بيراميدز',
      city_en: 'Cairo',
      city_ar: 'القاهرة',
      description_en: 'Legendary resort nestled right opposite the Great Pyramids of Giza, featuring lush historical gardens and sunset view infinity pools.',
      description_ar: 'منتجع أسطوري فاخر يقع قبالة أهرامات الجيزة الخالدة مباشرة، يضم حدائق ملكية غنّاء ومسابح بانورامية وإطلالات ساحرة على غروب الشمس.',
      rating: 4.9,
      image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
    },
    {
      name_en: 'Nile Jewel Boutique Hotel',
      name_ar: 'فندق جوهرة النيل البوتيكي',
      city_en: 'Cairo',
      city_ar: 'القاهرة',
      description_en: 'Exclusive Nile-front boutique hotel in prestigious Zamalek, offering private river terraces, art-deco suites, and gourmet Egyptian fusion dining.',
      description_ar: 'فندق بوتيكي راقٍ مطل مباشرة على نهر النيل في حي الزمالك العريق، يوفر شرفات خاصة على النهر وأجنحة أنيقة ومطاعم استثنائية.',
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80'
    },
    {
      name_en: 'Coral Bay Sharm Resort & Spa',
      name_ar: 'منتجع خليج المرجان وسبا شرم الشيخ',
      city_en: 'Sharm El Sheikh',
      city_ar: 'شرم الشيخ',
      description_en: 'Tropical Red Sea sanctuary boasting pristine private coral reefs, multi-tier infinity pools, certified PADI diving center, and sea-view villas.',
      description_ar: 'ملاذ استوائي خلاب على ساحل البحر الأحمر يضم حيداً مرجانياً خاصاً، ومسابح لامتناهية متدرجة، ومركز غوص معتمد وفيلات مطلة على البحر.',
      rating: 4.9,
      image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'
    },
    {
      name_en: 'El Gouna Azure Lagoon Hotel',
      name_ar: 'فندق لاجون الجونة الفيروزي',
      city_en: 'Hurghada',
      city_ar: 'الغردقة',
      description_en: 'Chic waterfront oasis set across sparkling turquoise lagoons in El Gouna, with direct kitesurfing beach access, marina golf, and yacht berths.',
      description_ar: 'واحة مائية عصرية وسط بحيرات الجونة الفيروزية الساحرة، مع شاطئ خاص لرياضة الكايت سيرف، ونادي جولف، ومارينا لليخوت.',
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80'
    },
    {
      name_en: 'Karnak Royal Nile Palace',
      name_ar: 'قصر الكرنك الملكي على النيل',
      city_en: 'Luxor',
      city_ar: 'الأقصر',
      description_en: 'Palatial historic sanctuary situated on the eastern bank of the Nile overlooking the Valley of the Kings, surrounded by ancient palm groves.',
      description_ar: 'صرح ملكي تاريخي مهيب على الضفة الشرقية لنهر النيل مواجهاً لوادي الملوك، تحيط به بساتين النخيل والآثار المصرية القديمة.',
      rating: 4.9,
      image_url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80'
    },
    {
      name_en: 'Nubian Sunset Heritage Resort',
      name_ar: 'منتجع غروب النوبة التراثي أسوان',
      city_en: 'Aswan',
      city_ar: 'أسوان',
      description_en: 'Authentic colorful Nubian architecture perched atop granite cliffs on Elephantine Island, offering felucca sailings and panoramic sunset views.',
      description_ar: 'عمارة نوبية أصيلة نابضة بالألوان فوق الصخور الجرانيتية بجزيرة إلفنتين بأسوان، تتيح جولات الفلوكة النيلية وإطلالات ساحرة على الغروب.',
      rating: 4.7,
      image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
    },
    {
      name_en: 'Stanley Bay Mediterranean Hotel',
      name_ar: 'فندق خليج ستانلي المتوسطي',
      city_en: 'Alexandria',
      city_ar: 'الإسكندرية',
      description_en: 'Premier seafront icon overlooking the celebrated Stanley Bridge and Mediterranean coastline, featuring private cabins and seafood terraces.',
      description_ar: 'أيقونة ساحلية بإطلالة مباشرة على كوبري ستانلي الشهير وكورنيش البحر الأبيض المتوسط، تضم كبائن شاطئية وتراسات مأكولات بحرية فاخرة.',
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80'
    },
    {
      name_en: 'Adrere Desert Eco-Lodge Siwa',
      name_ar: 'إيكو لودج أدرير الصحراوي سيوة',
      city_en: 'Siwa',
      city_ar: 'سيوة',
      description_en: 'World-renowned eco-lodge hand-built with salt rock and olive wood at the foot of the White Mountain, illuminated by beeswax candles under star-filled desert skies.',
      description_ar: 'إيكو لودج بيئي عالمي مشيّد يدويًا من صخور الملح وخشب الزيتون عند سفح الجبل الأبيض، تضيئه الشموع الطبيعية تحت نجوم الصحراء الخلابة.',
      rating: 4.9,
      image_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80'
    }
  ];

  const hotelIds = [];
  for (const h of hotelsData) {
    const res = insertHotel.run(
      h.name_en,
      h.name_ar,
      h.city_en,
      h.city_ar,
      h.description_en,
      h.description_ar,
      h.rating,
      h.image_url
    );
    hotelIds.push(res.lastInsertRowid);
  }
  console.log(`✓ Seeded ${hotelIds.length} Iconic Egyptian Hotels`);

  // 3. Seed Rooms
  const insertRoom = db.prepare(`
    INSERT INTO rooms (hotel_id, room_type_en, room_type_ar, price_per_night, capacity, amenities, is_available, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const roomsData = [
    // Hotel 1: Mena Horizon Pyramids Resort (Cairo) -> 3,800 - 6,500 EGP (min_price: 3,800)
    {
      hotel_id: hotelIds[0],
      room_type_en: 'Grand Heritage Garden Deluxe',
      room_type_ar: 'غرفة ديلوكس بإطلالة الحدائق الملكية',
      price_per_night: 3800,
      capacity: 2,
      amenities: 'Terrace to Gardens, King Bed, Espresso Bar, Luxury Egyptian Cotton Linens',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[0],
      room_type_en: 'Historic Pyramids View Executive Suite',
      room_type_ar: 'جناح تنفيذي بإطلالة الأهرامات والحدائق',
      price_per_night: 4800,
      capacity: 3,
      amenities: 'Pyramids Panorama Balcony, Workstation, High-speed Fiber WiFi, Marble Bath',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[0],
      room_type_en: 'Pyramids View Royal King Suite',
      room_type_ar: 'الجناح الملكي كينغ بإطلالة الأهرامات',
      price_per_night: 6500,
      capacity: 2,
      amenities: 'Full Pyramids Panorama, Private Balcony, Marble Bath, High-speed WiFi, 24/7 Butler',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80'
    },

    // Hotel 2: Nile Jewel Boutique Hotel (Cairo) -> 2,900 - 5,200 EGP (min_price: 2,900)
    {
      hotel_id: hotelIds[1],
      room_type_en: 'Zamalek Nile View Deluxe Room',
      room_type_ar: 'غرفة الزمالك ديلوكس بإطلالة النيل',
      price_per_night: 2900,
      capacity: 2,
      amenities: 'Nile River View, Art-Deco Furniture, Egyptian Linens, Artisanal Minibar',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[1],
      room_type_en: 'Boutique Classic River Suite',
      room_type_ar: 'جناح كلاسيكي بوتيكي مطل على النيل',
      price_per_night: 3800,
      capacity: 2,
      amenities: 'Private Balcony, Deep Soaking Tub, Smart TV, Sunset Lounge Access',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[1],
      room_type_en: 'Superior Nile Terrace Suite',
      room_type_ar: 'جناح سوبيريور بتراس بانورامي على النيل',
      price_per_night: 5200,
      capacity: 2,
      amenities: 'Panoramic River View, Deep Soaking Tub, Smart TV, Sunset Lounge Access, Gourmet Breakfast',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80'
    },

    // Hotel 3: Coral Bay Sharm Resort & Spa (Sharm El Sheikh) -> 3,400 - 7,800 EGP (min_price: 3,400)
    {
      hotel_id: hotelIds[2],
      room_type_en: 'Coral Reef Deluxe King Room',
      room_type_ar: 'غرفة ديلوكس كينغ مطلة على الشعاب',
      price_per_night: 3400,
      capacity: 2,
      amenities: 'Red Sea Balcony, Jacuzzi, Snorkeling Passes, Complimentary Buffet Breakfast',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[2],
      room_type_en: 'Red Sea Panorama Suite',
      room_type_ar: 'جناح بانوراما البحر الأحمر الفاخر',
      price_per_night: 4600,
      capacity: 3,
      amenities: 'Sea View Terrace, Hydro-massage Shower, PADI Diving Club Discounts, Sunset Lounge',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[2],
      room_type_en: 'Overwater Beachfront Royal Villa',
      room_type_ar: 'فيلا شاطئية ملكية بإطلالة بحرية مباشرة',
      price_per_night: 7800,
      capacity: 4,
      amenities: 'Direct Beach Access, Private Plunge Pool, Dive Gear Storage, Sunset Deck, Butler Service',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80'
    },

    // Hotel 4: El Gouna Azure Lagoon Hotel / Hurghada Azure Beach Resort (Hurghada) -> 2,600 - 5,400 EGP (min_price: 2,600)
    {
      hotel_id: hotelIds[3],
      room_type_en: 'Azure Lagoon Deluxe Room',
      room_type_ar: 'غرفة لاجون ديلوكس مطلة على البحيرة',
      price_per_night: 2600,
      capacity: 2,
      amenities: 'Direct Lagoon Balcony, Kitesurfing Beach Shuttle, Sun Loungers, High-speed WiFi',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[3],
      room_type_en: 'Premium Sea Breeze Terrace Room',
      room_type_ar: 'غرفة بريميوم بتراس نسيم البحر',
      price_per_night: 3900,
      capacity: 2,
      amenities: 'Panoramic Lagoon Views, King Size Bed, Espresso Machine, Marina Yacht Club Access',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[3],
      room_type_en: 'Lagoon Waterfront Executive Suite',
      room_type_ar: 'جناح تنفيذي مباشر على بحيرة الجونة',
      price_per_night: 5400,
      capacity: 3,
      amenities: 'Private Jetty to Lagoon, Sunbeds, Nespresso Machine, Marina Shuttle Service',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80'
    },

    // Hotel 5: Karnak Royal Nile Palace / Luxor Temple View Palace (Luxor) -> 2,400 - 4,900 EGP (min_price: 2,400)
    {
      hotel_id: hotelIds[4],
      room_type_en: 'Temple View Heritage Room',
      room_type_ar: 'غرفة تراثية بإطلالة المعابد والنيل',
      price_per_night: 2400,
      capacity: 2,
      amenities: 'Historic Architecture, Nile & Garden Views, Egyptian Cotton Bedding, Tea Station',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[4],
      room_type_en: 'Ancient Thebes Deluxe Room',
      room_type_ar: 'غرفة طيبة القديمة ديلوكس',
      price_per_night: 3300,
      capacity: 3,
      amenities: 'Direct Nile Balcony, Hand-carved Wooden Furniture, Marble Bathroom, Pool Access',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[4],
      room_type_en: 'Pharaonic Royal Suite',
      room_type_ar: 'الجناح الفرعوني الملكي على النيل',
      price_per_night: 4900,
      capacity: 2,
      amenities: 'Nile Panorama, Handcrafted Wood Decor, Egyptian Alabaster Bath, Sunset Tea Service',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80'
    },

    // Hotel 6: Nubian Sunset Heritage Resort / Aswan Nubian Island Lodge (Aswan) -> 2,100 - 4,200 EGP (min_price: 2,100)
    {
      hotel_id: hotelIds[5],
      room_type_en: 'Traditional Nubian Riverview Room',
      room_type_ar: 'غرفة نوبية تقليدية مطلة على النيل',
      price_per_night: 2100,
      capacity: 2,
      amenities: 'Hand-painted Dome Ceiling, River Terrace, Homemade Nubian Breakfast, Felucca Tour',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[5],
      room_type_en: 'Nile Cataract Sunset Deluxe',
      room_type_ar: 'غرفة شلالات النيل ديلوكس بإطلالة الغروب',
      price_per_night: 2900,
      capacity: 2,
      amenities: 'Elephantine Island Cliff View, Shaded Balcony, Organic Local Tea, Sunset Felucca Pass',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[5],
      room_type_en: 'Elephantine Royal Dome Suite',
      room_type_ar: 'جناح القبة الملكية في جزيرة إلفنتين',
      price_per_night: 4200,
      capacity: 3,
      amenities: 'Panoramic Cataract Nile View, Private Rooftop Terrace, Traditional Dinner Included',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80'
    },

    // Hotel 7: Stanley Bay Mediterranean Hotel / Alexandria Mediterranean Grand (Alexandria) -> 2,200 - 4,500 EGP (min_price: 2,200)
    {
      hotel_id: hotelIds[6],
      room_type_en: 'Mediterranean Seafront Classic Room',
      room_type_ar: 'غرفة كلاسيكية بإطلالة البحر الأبيض المتوسط',
      price_per_night: 2200,
      capacity: 2,
      amenities: 'Corniche Sea View, Vintage Balcony, Marble Bathroom, Fresh Seafood Breakfast',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[6],
      room_type_en: 'Royal Alexandria Corniche Suite',
      room_type_ar: 'جناح كورنيش الإسكندرية الملكي',
      price_per_night: 3400,
      capacity: 3,
      amenities: 'Panoramic Stanley Bay Vista, High Ceilings, Jacuzzi Bath, Afternoon High Tea',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[6],
      room_type_en: 'Stanley Bridge Seafront Deluxe',
      room_type_ar: 'غرفة ديلوكس مواجهة لكوبري ستانلي',
      price_per_night: 4500,
      capacity: 2,
      amenities: 'Direct Stanley Bridge View, Private Terrace, Seafood Dining Club Privileges',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80'
    },

    // Hotel 8: Adrere Desert Eco-Lodge Siwa / Siwa Oasis Eco-Sanctuary (Siwa) -> 1,950 - 3,600 EGP (min_price: 1,950)
    {
      hotel_id: hotelIds[7],
      room_type_en: 'Desert Starlight Eco-Room',
      room_type_ar: 'غرفة واحة النجوم البيئية بسيوة',
      price_per_night: 1950,
      capacity: 2,
      amenities: 'Kershef Mud-Salt Architecture, Beeswax Candlelight, Organic Oasis Breakfast, Spring Pool',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[7],
      room_type_en: 'Siwa Palm Garden Lodge',
      room_type_ar: 'لودج بساتين نخيل سيوة والينابيع',
      price_per_night: 2600,
      capacity: 3,
      amenities: 'Olive Wood Shaded Patio, Natural Hot Spring Access, Desert 4x4 Tour Discount',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80'
    },
    {
      hotel_id: hotelIds[7],
      room_type_en: 'Salt-Rock Mountain Sanctuary Suite',
      room_type_ar: 'جناح صخور الملح الجبلي الطبيعي الملكي',
      price_per_night: 3600,
      capacity: 2,
      amenities: 'Hand-carved Salt Rock Bed, Skylight for Stargazing, Private Thermal Pool, Candlelit Dinner',
      is_available: 1,
      image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80'
    }
  ];

  const roomIds = [];
  for (const r of roomsData) {
    const res = insertRoom.run(
      r.hotel_id,
      r.room_type_en,
      r.room_type_ar,
      r.price_per_night,
      r.capacity,
      r.amenities,
      r.is_available,
      r.image_url
    );
    roomIds.push(res.lastInsertRowid);
  }
  console.log(`✓ Seeded ${roomIds.length} Luxury Egyptian Rooms & Suites`);

  // 4. Seed Tours
  const insertTour = db.prepare(`
    INSERT INTO tours (title_en, title_ar, destination_en, destination_ar, duration_days, price_per_person, available_seats, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const toursData = [
    {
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
      title_en: 'Aswan Nubian Village, Philae Temple & Felucca Sunset Sailing',
      title_ar: 'جولة القرية النوبية ومعبد فيلة وغروب الفلوكة في أسوان',
      destination_en: 'Aswan',
      destination_ar: 'أسوان',
      duration_days: 1,
      price_per_person: 850,
      available_seats: 16,
      image_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80'
    },
    {
      title_en: 'Alexandria Citadel of Qaitbay, Library & Coastal Heritage Walk',
      title_ar: 'جولة قلعة قايتباي ومكتبة الإسكندرية التراثية وكورنيش البحر',
      destination_en: 'Alexandria',
      destination_ar: 'الإسكندرية',
      duration_days: 1,
      price_per_person: 750,
      available_seats: 15,
      image_url: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1000&q=80'
    }
  ];

  const tourIds = [];
  for (const t of toursData) {
    const res = insertTour.run(
      t.title_en,
      t.title_ar,
      t.destination_en,
      t.destination_ar,
      t.duration_days,
      t.price_per_person,
      t.available_seats,
      t.image_url
    );
    tourIds.push(res.lastInsertRowid);
  }
  console.log(`✓ Seeded ${tourIds.length} Authentic Egyptian Tours`);

  // 5. Seed Promo Codes
  const insertPromo = db.prepare(`
    INSERT INTO promo_codes (code, discount_percent, expiry_date, is_active)
    VALUES (?, ?, ?, ?)
  `);

  insertPromo.run('TERHAL15', 15, '2028-12-31', 1);
  insertPromo.run('EGYPT20', 20, '2028-12-31', 1);
  insertPromo.run('SUMMER10', 10, '2028-09-30', 1);
  insertPromo.run('WINTER30', 30, '2025-01-01', 0); // Expired / Inactive for testing
  console.log('✓ Seeded Active Promo Codes: TERHAL15 (15%), EGYPT20 (20%), SUMMER10 (10%)');

  // 6. Seed Sample Bookings & Payments
  const insertBooking = db.prepare(`
    INSERT INTO bookings (user_id, booking_type, item_id, check_in_date, check_out_date, guests_count, subtotal, discount_amount, promo_code, total_price, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPayment = db.prepare(`
    INSERT INTO payments (booking_id, amount, payment_method, transaction_ref, payment_status, paid_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const now = new Date();
  const futureCheckIn = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const futureCheckOut = new Date(now.getTime() + 11 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // 3 nights @ 7,800 EGP = 23,400 - 15% promo (3,510) = 19,890 + 10% tax (1,989) = 21,879 EGP
  const booking1 = insertBooking.run(
    customerResult.lastInsertRowid,
    'hotel',
    roomIds[0], // Room 1 of Mena Horizon
    futureCheckIn,
    futureCheckOut,
    2,
    23400,
    3510,
    'TERHAL15',
    21879,
    'confirmed',
    new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertPayment.run(
    booking1.lastInsertRowid,
    21879,
    'credit_card',
    'TXN-TRH-2026-001',
    'paid',
    new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
  );

  // Completed past booking for Karim
  const pastCheckIn = new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const pastCheckOut = new Date(now.getTime() - 37 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  // 3 nights @ 2,200 EGP = 6,600 + 10% tax (660) = 7,260 EGP
  const pastBooking = insertBooking.run(
    customerResult.lastInsertRowid,
    'hotel',
    roomIds[3], // Zamalek Executive Twin
    pastCheckIn,
    pastCheckOut,
    2,
    6600,
    0,
    null,
    7260,
    'confirmed',
    new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertPayment.run(
    pastBooking.lastInsertRowid,
    7260,
    'apple_pay',
    'TXN-TRH-2026-002',
    'paid',
    new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000).toISOString()
  );

  // Active tour booking: Ras Mohammed Snorkeling (12 days from now)
  const futureTourDate = new Date(now.getTime() + 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  // 2 guests @ 1,250 EGP = 2,500 + 10% tax (250) = 2,750 EGP
  const booking3 = insertBooking.run(
    customerResult.lastInsertRowid,
    'tour',
    tourIds[2], // Ras Mohammed Snorkeling
    futureTourDate,
    null,
    2,
    2500,
    0,
    null,
    2750,
    'confirmed',
    new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertPayment.run(
    booking3.lastInsertRowid,
    2750,
    'wallet',
    'TXN-TOUR-99120',
    'paid',
    new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
  );

  // Active Hotel booking: Zamalek Executive Twin with Cash on Arrival (Pending payment status)
  const cashCheckIn = new Date(now.getTime() + 16 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const cashCheckOut = new Date(now.getTime() + 19 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  // 3 nights @ 2,200 EGP = 6,600 + 10% tax (660) = 7,260 EGP
  const booking4 = insertBooking.run(
    customerResult.lastInsertRowid,
    'hotel',
    roomIds[3], // Zamalek Executive Twin
    cashCheckIn,
    cashCheckOut,
    2,
    6600,
    0,
    null,
    7260,
    'confirmed',
    new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString()
  );

  insertPayment.run(
    booking4.lastInsertRowid,
    7260,
    'cash',
    'TXN-TRH-2026-004',
    'unpaid',
    null
  );

  // 6b. Seed Dedicated Official E-Voucher Booking #171 (#TRH-2026-171)
  try {
    db.prepare(`
      INSERT OR REPLACE INTO bookings (id, user_id, booking_type, item_id, check_in_date, check_out_date, guests_count, subtotal, discount_amount, promo_code, total_price, status, created_at)
      VALUES (171, ?, 'hotel', ?, ?, ?, 2, 23400, 3510, 'TERHAL15', 21879, 'confirmed', ?)
    `).run(
      customerResult.lastInsertRowid,
      roomIds[0],
      futureCheckIn,
      futureCheckOut,
      new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
    );

    db.prepare('DELETE FROM payments WHERE booking_id = 171').run();
    db.prepare(`
      INSERT INTO payments (booking_id, amount, payment_method, transaction_ref, payment_status, paid_at)
      VALUES (171, 21879, 'credit_card', 'TXN-TRH-2026-171', 'paid', ?)
    `).run(new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString());
  } catch (e) {
    console.warn('Booking 171 seed note:', e.message);
  }

  console.log('✓ Seeded Sample Bookings & Payments with Promo Code Applications');

  // 7. Seed Verified Guest Reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (user_id, item_type, item_id, rating, comment, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertReview.run(
    customerResult.lastInsertRowid,
    'hotel',
    hotelIds[0], // Mena Horizon
    5,
    'إقامة لا تُنسى أمام أهرامات الجيزة الخالدة! خدمة استثنائية ونظافة فائقة وإطلالة الغروب تسحر القلوب. أنصح الجميع بتجربة الجناح الملكي.',
    new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertReview.run(
    customer2Result.lastInsertRowid,
    'hotel',
    hotelIds[0], // Mena Horizon
    5,
    'Unbelievable Pyramids panorama right from the private balcony! The historical gardens and warm Egyptian hospitality exceeded all our expectations.',
    new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertReview.run(
    customerResult.lastInsertRowid,
    'hotel',
    hotelIds[2], // Coral Bay Sharm
    5,
    'منتجع شاطئي عالمي في شرم الشيخ. الشعب المرجانية الخاصة مبهرة ومركز الغوص محترف للغاية. تجربة غوص فريدة مع العائلة.',
    new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertReview.run(
    customer2Result.lastInsertRowid,
    'tour',
    tourIds[0], // Pyramids day tour
    5,
    'مرشد سياحي متمكن ومنظم جداً. زيارة المتحف المصري الكبير مع الأهرامات كانت قمة في الروعة، وافر الشكر لفريق ترحال على التنظيم الممتاز.',
    new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString()
  );

  console.log('✓ Seeded Verified Bilingual Guest Reviews');

  // 8. Seed Enterprise Audit Logs
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (actor_id, actor_name, action_type, entity_name, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertAudit.run(
    adminResult.lastInsertRowid,
    'System Administrator',
    'SYSTEM_INIT',
    'TERHAL_CORE',
    'Enterprise system initialized with Egyptian hospitality database and TPS/MIS/DSS layers.',
    new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertAudit.run(
    adminResult.lastInsertRowid,
    'System Administrator',
    'PROMO_CREATE',
    'promo_codes',
    'Created active promotional discount codes: TERHAL15 (15%) and EGYPT20 (20%).',
    new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertAudit.run(
    customerResult.lastInsertRowid,
    'Karim El-Sayed',
    'BOOKING_CREATED',
    'bookings',
    'Reservation #1 created for Mena Horizon Pyramids Resort with promo code TERHAL15 applied.',
    new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
  );

  insertAudit.run(
    adminResult.lastInsertRowid,
    'System Administrator',
    'PRICE_UPDATED',
    'hotels',
    'Updated seasonal rate for Coral Bay Sharm Resort from $170 to $190.',
    new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
  );

  console.log('✓ Seeded Enterprise Audit Logs');
  console.log('--- TERHAL (ترحال) Enterprise Seeding Completed Successfully ---');
}

if (require.main === module) {
  seed();
}

module.exports = seed;
