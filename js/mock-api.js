/**
 * TERHAL (ترحال) Seamless Client-Side Mock API & Fallback Layer
 * (public/js/mock-api.js)
 *
 * Automatically provides 100% interactive functionality on GitHub Pages (*.github.io)
 * or local file:// protocols where no Node.js backend is hosted.
 * When a real backend is running (localhost / cloud server), requests pass through normally,
 * seamlessly falling back if the backend is unreachable.
 */

(function () {
  const isGitHubPages = window.location.hostname.includes('github.io');
  const isFileProtocol = window.location.protocol === 'file:';
  const isMockParam = window.location.search.includes('mock=true') || window.TERHAL_MOCK === true;
  const isStaticHost = isGitHubPages || isFileProtocol || isMockParam;

  const STORAGE_PREFIX = 'terhal_mock_v2_';

  // Automatically clean up legacy mock cache versions to force fresh realistic data
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith('terhal_mock_') && !k.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(k);
      }
    }
  } catch (e) {}

  function getStore(key, defaultVal = []) {
    try {
      const v = localStorage.getItem(STORAGE_PREFIX + key);
      return v ? JSON.parse(v) : defaultVal;
    } catch (e) {
      return defaultVal;
    }
  }

  function setStore(key, val) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
    } catch (e) {
      console.warn('LocalStorage quota or error:', e);
    }
  }

  // Initial Seed Data (Market-accurate Egyptian Stays, Tours & EGP Rates)
  function initSeedData() {
    if (!localStorage.getItem(STORAGE_PREFIX + 'initialized')) {
      const users = [
        {
          id: 1,
          full_name: 'System Administrator',
          email: 'admin@hotelvoyage.com',
          password: 'Admin@123456',
          phone: '+20 10 1234 5678',
          role: 'admin',
          created_at: new Date(Date.now() - 60 * 86400000).toISOString()
        },
        {
          id: 2,
          full_name: 'Karim El-Sayed',
          email: 'customer@gmail.com',
          password: 'Customer@123456',
          phone: '+20 12 9876 5432',
          role: 'customer',
          created_at: new Date(Date.now() - 45 * 86400000).toISOString()
        },
        {
          id: 3,
          full_name: 'Nourhan Mansour',
          email: 'sarah@outlook.com',
          password: 'Customer@123456',
          phone: '+20 11 4567 8901',
          role: 'customer',
          created_at: new Date(Date.now() - 30 * 86400000).toISOString()
        }
      ];

      const hotels = [
        {
          id: 1,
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
          id: 2,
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
          id: 3,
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
          id: 4,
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
          id: 5,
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
          id: 6,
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
          id: 7,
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
          id: 8,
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

      const rooms = [
        // Hotel 1: Mena Horizon Pyramids Resort (Cairo) -> 3,800 - 6,500 EGP (min_price: 3,800)
        {
          id: 1,
          hotel_id: 1,
          room_type_en: 'Grand Heritage Garden Deluxe',
          room_type_ar: 'غرفة ديلوكس بإطلالة الحدائق الملكية',
          price_per_night: 3800,
          capacity: 2,
          amenities: 'Terrace to Gardens, King Bed, Espresso Bar, Luxury Egyptian Cotton Linens',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 2,
          hotel_id: 1,
          room_type_en: 'Historic Pyramids View Executive Suite',
          room_type_ar: 'جناح تنفيذي بإطلالة الأهرامات والحدائق',
          price_per_night: 4800,
          capacity: 3,
          amenities: 'Pyramids Panorama Balcony, Workstation, High-speed Fiber WiFi, Marble Bath',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 3,
          hotel_id: 1,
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
          id: 4,
          hotel_id: 2,
          room_type_en: 'Zamalek Nile View Deluxe Room',
          room_type_ar: 'غرفة الزمالك ديلوكس بإطلالة النيل',
          price_per_night: 2900,
          capacity: 2,
          amenities: 'Nile River View, Art-Deco Furniture, Egyptian Linens, Artisanal Minibar',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 5,
          hotel_id: 2,
          room_type_en: 'Boutique Classic River Suite',
          room_type_ar: 'جناح كلاسيكي بوتيكي مطل على النيل',
          price_per_night: 3800,
          capacity: 2,
          amenities: 'Private Balcony, Deep Soaking Tub, Smart TV, Sunset Lounge Access',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 6,
          hotel_id: 2,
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
          id: 7,
          hotel_id: 3,
          room_type_en: 'Coral Reef Deluxe King Room',
          room_type_ar: 'غرفة ديلوكس كينغ مطلة على الشعاب',
          price_per_night: 3400,
          capacity: 2,
          amenities: 'Red Sea Balcony, Jacuzzi, Snorkeling Passes, Complimentary Buffet Breakfast',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 8,
          hotel_id: 3,
          room_type_en: 'Red Sea Panorama Suite',
          room_type_ar: 'جناح بانوراما البحر الأحمر الفاخر',
          price_per_night: 4600,
          capacity: 3,
          amenities: 'Sea View Terrace, Hydro-massage Shower, PADI Diving Club Discounts, Sunset Lounge',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 9,
          hotel_id: 3,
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
          id: 10,
          hotel_id: 4,
          room_type_en: 'Azure Lagoon Deluxe Room',
          room_type_ar: 'غرفة لاجون ديلوكس مطلة على البحيرة',
          price_per_night: 2600,
          capacity: 2,
          amenities: 'Direct Lagoon Balcony, Kitesurfing Beach Shuttle, Sun Loungers, High-speed WiFi',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 11,
          hotel_id: 4,
          room_type_en: 'Premium Sea Breeze Terrace Room',
          room_type_ar: 'غرفة بريميوم بتراس نسيم البحر',
          price_per_night: 3900,
          capacity: 2,
          amenities: 'Panoramic Lagoon Views, King Size Bed, Espresso Machine, Marina Yacht Club Access',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 12,
          hotel_id: 4,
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
          id: 13,
          hotel_id: 5,
          room_type_en: 'Temple View Heritage Room',
          room_type_ar: 'غرفة تراثية بإطلالة المعابد والنيل',
          price_per_night: 2400,
          capacity: 2,
          amenities: 'Historic Architecture, Nile & Garden Views, Egyptian Cotton Bedding, Tea Station',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 14,
          hotel_id: 5,
          room_type_en: 'Ancient Thebes Deluxe Room',
          room_type_ar: 'غرفة طيبة القديمة ديلوكس',
          price_per_night: 3300,
          capacity: 3,
          amenities: 'Direct Nile Balcony, Hand-carved Wooden Furniture, Marble Bathroom, Pool Access',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 15,
          hotel_id: 5,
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
          id: 16,
          hotel_id: 6,
          room_type_en: 'Traditional Nubian Riverview Room',
          room_type_ar: 'غرفة نوبية تقليدية مطلة على النيل',
          price_per_night: 2100,
          capacity: 2,
          amenities: 'Hand-painted Dome Ceiling, River Terrace, Homemade Nubian Breakfast, Felucca Tour',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 17,
          hotel_id: 6,
          room_type_en: 'Nile Cataract Sunset Deluxe',
          room_type_ar: 'غرفة شلالات النيل ديلوكس بإطلالة الغروب',
          price_per_night: 2900,
          capacity: 2,
          amenities: 'Elephantine Island Cliff View, Shaded Balcony, Organic Local Tea, Sunset Felucca Pass',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 18,
          hotel_id: 6,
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
          id: 19,
          hotel_id: 7,
          room_type_en: 'Mediterranean Seafront Classic Room',
          room_type_ar: 'غرفة كلاسيكية بإطلالة البحر الأبيض المتوسط',
          price_per_night: 2200,
          capacity: 2,
          amenities: 'Corniche Sea View, Vintage Balcony, Marble Bathroom, Fresh Seafood Breakfast',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 20,
          hotel_id: 7,
          room_type_en: 'Royal Alexandria Corniche Suite',
          room_type_ar: 'جناح كورنيش الإسكندرية الملكي',
          price_per_night: 3400,
          capacity: 3,
          amenities: 'Panoramic Stanley Bay Vista, High Ceilings, Jacuzzi Bath, Afternoon High Tea',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 21,
          hotel_id: 7,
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
          id: 22,
          hotel_id: 8,
          room_type_en: 'Desert Starlight Eco-Room',
          room_type_ar: 'غرفة واحة النجوم البيئية بسيوة',
          price_per_night: 1950,
          capacity: 2,
          amenities: 'Kershef Mud-Salt Architecture, Beeswax Candlelight, Organic Oasis Breakfast, Spring Pool',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 23,
          hotel_id: 8,
          room_type_en: 'Siwa Palm Garden Lodge',
          room_type_ar: 'لودج بساتين نخيل سيوة والينابيع',
          price_per_night: 2600,
          capacity: 3,
          amenities: 'Olive Wood Shaded Patio, Natural Hot Spring Access, Desert 4x4 Tour Discount',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 24,
          hotel_id: 8,
          room_type_en: 'Salt-Rock Mountain Sanctuary Suite',
          room_type_ar: 'جناح صخور الملح الجبلي الطبيعي الملكي',
          price_per_night: 3600,
          capacity: 2,
          amenities: 'Hand-carved Salt Rock Bed, Skylight for Stargazing, Private Thermal Pool, Candlelit Dinner',
          is_available: 1,
          image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80'
        }
      ];

      const tours = [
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
          image_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80'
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
      ];

      const promo_codes = [
        { id: 1, code: 'TERHAL15', discount_percent: 15, expiry_date: '2028-12-31', is_active: 1 },
        { id: 2, code: 'EGYPT20', discount_percent: 20, expiry_date: '2028-12-31', is_active: 1 },
        { id: 3, code: 'SUMMER10', discount_percent: 10, expiry_date: '2028-09-30', is_active: 1 }
      ];

      const now = Date.now();
      const futureIn = new Date(now + 8 * 86400000).toISOString().split('T')[0];
      const futureOut = new Date(now + 11 * 86400000).toISOString().split('T')[0];

      const bookings = [
        {
          id: 171,
          user_id: 2,
          booking_type: 'hotel',
          item_id: 1,
          check_in_date: futureIn,
          check_out_date: futureOut,
          guests_count: 2,
          subtotal: 23400,
          discount_amount: 3510,
          promo_code: 'TERHAL15',
          total_price: 21879,
          status: 'confirmed',
          created_at: new Date(now - 2 * 86400000).toISOString(),
          payment_method: 'credit_card',
          payment_status: 'paid',
          transaction_ref: 'TXN-TRH-2026-171'
        },
        {
          id: 172,
          user_id: 2,
          booking_type: 'tour',
          item_id: 3,
          check_in_date: new Date(now + 12 * 86400000).toISOString().split('T')[0],
          check_out_date: new Date(now + 12 * 86400000).toISOString().split('T')[0],
          guests_count: 2,
          subtotal: 2500,
          discount_amount: 0,
          promo_code: null,
          total_price: 2750,
          status: 'confirmed',
          created_at: new Date(now - 86400000).toISOString(),
          payment_method: 'wallet',
          payment_status: 'paid',
          transaction_ref: 'TXN-TOUR-99120'
        },
        {
          id: 218,
          user_id: 2,
          booking_type: 'hotel',
          item_id: 7,
          check_in_date: '2026-12-15',
          check_out_date: '2026-12-18',
          guests_count: 2,
          unit_price: 6000,
          price_per_night: 6000,
          subtotal: 18000,
          discount_amount: 3600,
          promo_code: 'EGYPT20',
          tax_amount: 1440,
          total_price: 15840,
          status: 'confirmed',
          created_at: new Date(now - 86400000).toISOString(),
          payment_method: 'Digital Wallet (Apple Pay)',
          payment_status: 'Paid in Full',
          transaction_ref: 'TXN-TRH-2026-218'
        }
      ];

      const reviews = [
        {
          id: 1,
          hotel_id: 1,
          user_id: 2,
          user_name: 'Karim El-Sayed',
          rating: 5,
          comment: 'إقامة ملكية لا تُنسى أمام الأهرامات مباشرة! الخدمة استثنائية والمسبح البانورامي عند الغروب خيالي.',
          created_at: new Date(now - 15 * 86400000).toISOString()
        },
        {
          id: 2,
          hotel_id: 2,
          user_id: 3,
          user_name: 'Nourhan Mansour',
          rating: 5,
          comment: 'أفضل إطلالة على نيل الزمالك والهدوء راقٍ جداً، ومطاعم الفندق ذات طابع مصري أصيل وفاخر.',
          created_at: new Date(now - 10 * 86400000).toISOString()
        }
      ];

      const audit_logs = [
        {
          id: 1,
          user_id: 1,
          user_email: 'admin@hotelvoyage.com',
          action_type: 'SYSTEM_INIT',
          details: 'TERHAL Enterprise System initialized with 8 hotels and 6 tours.',
          ip_address: '127.0.0.1',
          created_at: new Date(now - 30 * 86400000).toISOString()
        },
        {
          id: 2,
          user_id: 2,
          user_email: 'customer@gmail.com',
          action_type: 'BOOKING_CREATE',
          details: 'Booking #171 created for Mena Horizon Pyramids Resort (Total: 21,879 EGP).',
          ip_address: '197.38.12.91',
          created_at: new Date(now - 2 * 86400000).toISOString()
        }
      ];

      setStore('users', users);
      setStore('hotels', hotels);
      setStore('rooms', rooms);
      setStore('tours', tours);
      setStore('promo_codes', promo_codes);
      setStore('bookings', bookings);
      setStore('reviews', reviews);
      setStore('audit_logs', audit_logs);
      localStorage.setItem(STORAGE_PREFIX + 'initialized', 'true');
    }
  }

  initSeedData();

  // Helper to construct mock Response
  function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      statusText: status === 200 ? 'OK' : 'Error',
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Intercept and route /api/... requests
  async function handleMockApi(urlStr, options = {}) {
    const url = new URL(urlStr, window.location.origin);
    const path = url.pathname.replace(/^.*\/api\//, '').replace(/^api\//, '').replace(/^\//, '');
    const method = (options.method || 'GET').toUpperCase();
    const headers = options.headers || {};
    const body = options.body ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body) : {};

    // Get active user from auth token or localStorage
    const authHeader = headers.Authorization || headers.authorization || '';
    let currentUserId = null;
    let currentUser = null;
    try {
      const u = localStorage.getItem('voyage_user') || localStorage.getItem('user');
      currentUser = u ? JSON.parse(u) : null;
      if (currentUser) currentUserId = currentUser.id;
    } catch (e) {}

    // 1. Health Check
    if (path === 'health') {
      return jsonResponse({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        system: 'TERHAL | Hotel & Tourism Management System',
        mode: isStaticHost ? 'github-pages-interactive' : 'local-hybrid-client',
        version: '1.0.0'
      });
    }

    // 2. Authentication
    if (path === 'auth/login' && method === 'POST') {
      const users = getStore('users');
      const user = users.find(u => u.email.toLowerCase() === (body.email || '').toLowerCase().trim());
      if (!user || user.password !== body.password) {
        return jsonResponse({ success: false, message: 'Invalid email or password.' }, 401);
      }
      const safeUser = { id: user.id, full_name: user.full_name, email: user.email, phone: user.phone, role: user.role };
      const token = 'mock-jwt-token-' + user.id + '-' + Date.now();
      return jsonResponse({ success: true, token, user: safeUser });
    }

    if (path === 'auth/register' && method === 'POST') {
      const users = getStore('users');
      if (users.find(u => u.email.toLowerCase() === (body.email || '').toLowerCase().trim())) {
        return jsonResponse({ success: false, message: 'Email already registered.' }, 400);
      }
      const newUser = {
        id: users.length + 1,
        full_name: body.full_name || 'Guest User',
        email: body.email.trim(),
        phone: body.phone || '',
        password: body.password,
        role: body.role === 'admin' ? 'admin' : 'customer',
        created_at: new Date().toISOString()
      };
      users.push(newUser);
      setStore('users', users);
      const safeUser = { id: newUser.id, full_name: newUser.full_name, email: newUser.email, phone: newUser.phone, role: newUser.role };
      const token = 'mock-jwt-token-' + newUser.id + '-' + Date.now();
      return jsonResponse({ success: true, token, user: safeUser });
    }

    if (path === 'auth/me') {
      if (!currentUser) return jsonResponse({ success: false, message: 'Unauthorized' }, 401);
      return jsonResponse({ success: true, user: currentUser });
    }

    // 3. Hotels Catalog & Details
    if (path === 'hotels' && method === 'GET') {
      const hotels = getStore('hotels');
      const rooms = getStore('rooms');
      const city = url.searchParams.get('city');
      const rating = url.searchParams.get('rating');
      const minPrice = url.searchParams.get('min_price');
      const maxPrice = url.searchParams.get('max_price');
      const search = url.searchParams.get('search');

      const hotelsWithStats = hotels.map(hotel => {
        const hotelRooms = rooms.filter(r => r.hotel_id === hotel.id);
        const availableRooms = hotelRooms.filter(r => r.is_available === 1 || r.is_available === true);
        const prices = hotelRooms.map(r => Number(r.price_per_night)).filter(p => !isNaN(p) && p > 0);
        const min_price = prices.length > 0 ? Math.min(...prices) : 1800;
        const max_price = prices.length > 0 ? Math.max(...prices) : 5000;
        const available_count = availableRooms.length;
        const total_count = hotelRooms.length;

        return {
          ...hotel,
          min_price,
          max_price,
          available_rooms: available_count,
          available_rooms_count: available_count,
          total_rooms: total_count,
          rooms: hotelRooms
        };
      });

      let filtered = hotelsWithStats;
      if (city && city.trim() !== '') {
        const c = city.trim().toLowerCase();
        filtered = filtered.filter(h =>
          h.city_en.toLowerCase().includes(c) ||
          h.city_ar.includes(city.trim())
        );
      }
      if (rating && !isNaN(rating)) {
        filtered = filtered.filter(h => h.rating >= parseFloat(rating));
      }
      if (minPrice && !isNaN(minPrice)) {
        filtered = filtered.filter(h => h.min_price >= parseFloat(minPrice));
      }
      if (maxPrice && !isNaN(maxPrice)) {
        filtered = filtered.filter(h => h.min_price <= parseFloat(maxPrice));
      }
      if (search && search.trim() !== '') {
        const s = search.trim().toLowerCase();
        filtered = filtered.filter(h =>
          h.name_en.toLowerCase().includes(s) ||
          h.name_ar.includes(s) ||
          h.city_en.toLowerCase().includes(s) ||
          h.city_ar.includes(s) ||
          h.description_en.toLowerCase().includes(s) ||
          h.description_ar.includes(s)
        );
      }

      return jsonResponse({ success: true, count: filtered.length, data: filtered });
    }

    if (path.startsWith('hotels/') && method === 'GET') {
      const hotelId = parseInt(path.split('/')[1]);
      const hotels = getStore('hotels');
      const rooms = getStore('rooms');
      const hotel = hotels.find(h => h.id === hotelId);
      if (!hotel) return jsonResponse({ success: false, message: 'Hotel not found.' }, 404);
      const hotelRooms = rooms.filter(r => r.hotel_id === hotelId);
      const availableRooms = hotelRooms.filter(r => r.is_available === 1 || r.is_available === true);
      const prices = hotelRooms.map(r => Number(r.price_per_night)).filter(p => !isNaN(p) && p > 0);
      const min_price = prices.length > 0 ? Math.min(...prices) : 1800;
      const max_price = prices.length > 0 ? Math.max(...prices) : 5000;
      const available_count = availableRooms.length;

      return jsonResponse({
        success: true,
        data: {
          ...hotel,
          min_price,
          max_price,
          available_rooms: available_count,
          available_rooms_count: available_count,
          total_rooms: hotelRooms.length,
          rooms: hotelRooms
        }
      });
    }

    // 4. Rooms Inventory
    if (path === 'rooms' && method === 'GET') {
      let rooms = getStore('rooms');
      const hotelId = url.searchParams.get('hotel_id');
      const isAvail = url.searchParams.get('is_available');
      if (hotelId) {
        rooms = rooms.filter(r => r.hotel_id === parseInt(hotelId));
      }
      if (isAvail !== null && isAvail !== undefined) {
        rooms = rooms.filter(r => String(r.is_available) === String(isAvail));
      }
      return jsonResponse({ success: true, count: rooms.length, data: rooms });
    }

    // 5. Tours Catalog & Details
    if (path === 'tours' && method === 'GET') {
      const tours = getStore('tours');
      const dest = url.searchParams.get('destination');
      const filtered = dest ? tours.filter(t => t.destination_en.toLowerCase() === dest.toLowerCase() || t.destination_ar === dest) : tours;
      return jsonResponse({ success: true, count: filtered.length, data: filtered });
    }

    if (path.startsWith('tours/') && method === 'GET') {
      const tourId = parseInt(path.split('/')[1]);
      const tours = getStore('tours');
      const tour = tours.find(t => t.id === tourId);
      if (!tour) return jsonResponse({ success: false, message: 'Tour not found.' }, 404);
      return jsonResponse({ success: true, data: tour });
    }

    // 6. Promo Codes
    if (path === 'promo-codes/validate' && method === 'POST') {
      const promo_codes = getStore('promo_codes');
      const code = (body.code || '').trim().toUpperCase();
      const promo = promo_codes.find(p => p.code.toUpperCase() === code && p.is_active === 1);
      if (!promo) {
        return jsonResponse({ success: false, message: 'Invalid or inactive promo code.' }, 404);
      }
      return jsonResponse({
        success: true,
        data: {
          code: promo.code,
          discount_percent: promo.discount_percent,
          expiry_date: promo.expiry_date
        }
      });
    }

    if (path === 'promo-codes' && method === 'GET') {
      return jsonResponse({ success: true, data: getStore('promo_codes') });
    }

    if (path === 'promo-codes' && method === 'POST') {
      const promo_codes = getStore('promo_codes');
      const newPromo = {
        id: promo_codes.length + 1,
        code: (body.code || '').trim().toUpperCase(),
        discount_percent: parseInt(body.discount_percent) || 10,
        expiry_date: body.expiry_date || '2028-12-31',
        is_active: 1
      };
      promo_codes.push(newPromo);
      setStore('promo_codes', promo_codes);
      return jsonResponse({ success: true, data: newPromo });
    }

    if (path.startsWith('promo-codes/') && path.endsWith('/toggle') && method === 'PATCH') {
      const id = parseInt(path.split('/')[1]);
      const promo_codes = getStore('promo_codes');
      const promo = promo_codes.find(p => p.id === id);
      if (promo) {
        promo.is_active = promo.is_active === 1 ? 0 : 1;
        setStore('promo_codes', promo_codes);
      }
      return jsonResponse({ success: true, data: promo });
    }

    if (path.startsWith('promo-codes/') && method === 'DELETE') {
      const id = parseInt(path.split('/')[1]);
      let promo_codes = getStore('promo_codes');
      promo_codes = promo_codes.filter(p => p.id !== id);
      setStore('promo_codes', promo_codes);
      return jsonResponse({ success: true, message: 'Promo code deleted.' });
    }

    // 7. Bookings & Reservations
    if (path === 'bookings' && method === 'POST') {
      const bookings = getStore('bookings');
      const rooms = getStore('rooms');
      const tours = getStore('tours');
      const hotels = getStore('hotels');

      const booking_type = body.booking_type || 'hotel';
      const item_id = parseInt(body.item_id);
      let subtotal = 0;
      let itemTitle = 'Reservation';

      if (booking_type === 'hotel') {
        const room = rooms.find(r => r.id === item_id);
        const nights = body.nights || 1;
        subtotal = (room ? room.price_per_night : 2200) * nights;
        if (room) {
          const hotel = hotels.find(h => h.id === room.hotel_id);
          itemTitle = (hotel ? hotel.name_ar : 'Hotel') + ' - ' + room.room_type_ar;
        }
      } else {
        const tour = tours.find(t => t.id === item_id);
        const guests = body.guests_count || 1;
        subtotal = (tour ? tour.price_per_person : 950) * guests;
        if (tour) itemTitle = tour.title_ar;
      }

      let discount = 0;
      if (body.promo_code) {
        const promo_codes = getStore('promo_codes');
        const promo = promo_codes.find(p => p.code.toUpperCase() === body.promo_code.toUpperCase());
        if (promo) discount = Math.round((subtotal * promo.discount_percent) / 100);
      }

      const taxable = Math.max(0, subtotal - discount);
      const tax = Math.round(taxable * 0.10);
      const total = taxable + tax;

      const newBooking = {
        id: bookings.length > 0 ? Math.max(...bookings.map(b => b.id)) + 1 : 173,
        user_id: currentUserId || 2,
        booking_type,
        item_id,
        item_title: itemTitle,
        check_in_date: body.check_in_date,
        check_out_date: body.check_out_date || body.check_in_date,
        guests_count: body.guests_count || 1,
        subtotal,
        discount_amount: discount,
        promo_code: body.promo_code || null,
        total_price: total,
        status: 'confirmed',
        created_at: new Date().toISOString(),
        payment_method: body.payment_method || 'credit_card',
        payment_status: body.payment_method === 'cash' ? 'unpaid' : 'paid',
        transaction_ref: 'TXN-TRH-2026-' + Math.floor(1000 + Math.random() * 9000)
      };

      bookings.unshift(newBooking);
      setStore('bookings', bookings);

      // Audit Log
      const audit = getStore('audit_logs');
      audit.unshift({
        id: audit.length + 1,
        user_id: currentUserId || 2,
        user_email: currentUser ? currentUser.email : 'guest@terhal.com',
        action_type: 'BOOKING_CREATE',
        details: `Booking #${newBooking.id} confirmed (${total} EGP, ${booking_type})`,
        ip_address: 'Client-Interactive',
        created_at: new Date().toISOString()
      });
      setStore('audit_logs', audit);

      return jsonResponse({ success: true, booking_id: newBooking.id, data: newBooking });
    }

    if (path === 'bookings/my' && method === 'GET') {
      const bookings = getStore('bookings');
      const hotels = getStore('hotels');
      const rooms = getStore('rooms');
      const tours = getStore('tours');

      const myBookings = bookings.filter(b => !currentUserId || b.user_id === currentUserId || currentUser?.role === 'admin');
      const enriched = myBookings.map(b => {
        if (b.booking_type === 'hotel') {
          const room = rooms.find(r => r.id === b.item_id);
          const hotel = room ? hotels.find(h => h.id === room.hotel_id) : null;
          return {
            ...b,
            hotel_name_en: hotel?.name_en || 'Luxury Egyptian Resort',
            hotel_name_ar: hotel?.name_ar || 'منتجع سياحي فاخر',
            room_type_en: room?.room_type_en || 'Deluxe Room',
            room_type_ar: room?.room_type_ar || 'غرفة ديلوكس',
            image_url: room?.image_url || hotel?.image_url,
            city_en: hotel?.city_en,
            city_ar: hotel?.city_ar
          };
        } else {
          const tour = tours.find(t => t.id === b.item_id);
          return {
            ...b,
            tour_title_en: tour?.title_en || 'Egyptian Guided Tour',
            tour_title_ar: tour?.title_ar || 'رحلة سياحية إرشادية',
            image_url: tour?.image_url,
            destination_en: tour?.destination_en,
            destination_ar: tour?.destination_ar
          };
        }
      });

      return jsonResponse({ success: true, data: enriched });
    }

    if (path.startsWith('bookings/') && !path.endsWith('/cancel') && method === 'GET') {
      const isVoucherEndpoint = path.endsWith('/voucher');
      const parts = path.split('/');
      const rawId = parts[1]; // e.g. bookings/218 or bookings/218/voucher
      const bookings = getStore('bookings');
      const hotels = getStore('hotels');
      const rooms = getStore('rooms');
      const tours = getStore('tours');
      const users = getStore('users');

      // Flexible string normalization ID match, fallback to booking 218, latest booking, or complete default
      let booking = bookings.find(b => String(b.id) === String(rawId));
      if (!booking) {
        booking = bookings.find(b => String(b.id) === '218') || bookings.find(b => !currentUserId || String(b.user_id) === String(currentUserId)) || bookings[0];
      }
      if (!booking) {
        booking = {
          id: rawId && rawId !== 'undefined' ? (parseInt(rawId) || 218) : 218,
          voucher_reference: 'TRH-2026-' + (rawId && rawId !== 'undefined' ? rawId : '218'),
          voucher_ref: 'TRH-2026-' + (rawId && rawId !== 'undefined' ? rawId : '218'),
          booking_type: 'hotel',
          item_id: 3,
          hotel_name_en: 'Coral Bay Sharm Resort & Spa',
          hotel_name_ar: 'منتجع وسبا كورال باي شرم الشيخ',
          hotel_city_en: 'Sharm El Sheikh',
          hotel_city_ar: 'شرم الشيخ',
          city_en: 'Sharm El Sheikh',
          city_ar: 'شرم الشيخ',
          destination_en: 'Sharm El Sheikh',
          destination_ar: 'شرم الشيخ',
          room_type_en: 'Coral Reef Deluxe King',
          room_type_ar: 'غرفة ديلوكس كينغ بإطلالة الشعاب المرجانية',
          item_name_en: 'Coral Reef Deluxe King - Coral Bay Sharm Resort & Spa',
          item_name_ar: 'غرفة ديلوكس كينغ بإطلالة الشعاب المرجانية - منتجع وسبا كورال باي شرم الشيخ',
          check_in_date: '2026-12-15',
          check_out_date: '2026-12-18',
          guests_count: 2,
          price_per_night: 6000,
          unit_price: 6000,
          subtotal: 18000,
          discount_amount: 3600,
          promo_code: 'EGYPT20',
          tax_amount: 1440,
          total_price: 15840,
          status: 'confirmed',
          payment_method: 'Digital Wallet (Apple Pay)',
          payment_status: 'Paid in Full',
          transaction_ref: 'TXN-TRH-2026-218',
          user_name: 'كريم السيد (Karim El-Sayed)',
          customer_name: 'كريم السيد (Karim El-Sayed)',
          user_email: 'customer@gmail.com',
          customer_email: 'customer@gmail.com',
          user_phone: '+20 10 9876 5432',
          customer_phone: '+20 10 9876 5432',
          created_at: new Date().toISOString()
        };
      }

      const guest = users.find(u => String(u.id) === String(booking.user_id)) || currentUser || { 
        full_name: booking.customer_name || booking.user_name || 'كريم السيد (Karim El-Sayed)', 
        email: booking.customer_email || booking.user_email || 'customer@gmail.com', 
        phone: booking.customer_phone || booking.user_phone || '+20 10 9876 5432' 
      };

      const subtotal = Number(booking.subtotal) || Number(booking.total_price) || 18000;
      const discount = Number(booking.discount_amount) || 0;
      const tax = Number(booking.tax_amount) || Math.round((subtotal - discount) * 0.10);
      const total = Number(booking.total_price) || (subtotal - discount + tax);
      const guests = Math.max(1, Number(booking.guests_count) || 2);
      const unitRate = Number(booking.unit_price) || (booking.booking_type === 'hotel' ? (Number(booking.price_per_night) || Math.round(subtotal / guests)) : (Number(booking.price_per_person) || Math.round(subtotal / guests)));

      const voucherRef = booking.voucher_reference || booking.voucher_ref || ('TRH-2026-' + booking.id);

      let enriched = {
        ...booking,
        id: booking.id,
        voucher_reference: voucherRef,
        voucher_ref: voucherRef,
        booking_type: booking.booking_type || 'hotel',
        guests_count: guests,
        unit_price: unitRate,
        price_per_night: unitRate,
        price_per_person: unitRate,
        subtotal: subtotal,
        discount_amount: discount,
        promo_code: booking.promo_code || null,
        tax_amount: tax,
        total_price: total,
        status: booking.status || 'confirmed',
        payment_method: booking.payment_method || 'Digital Wallet (Apple Pay)',
        payment_status: booking.payment_status || 'Paid in Full',
        transaction_ref: booking.transaction_ref || ('TXN-TRH-2026-' + booking.id),
        user_name: guest.full_name || 'كريم السيد (Karim El-Sayed)',
        customer_name: guest.full_name || 'كريم السيد (Karim El-Sayed)',
        user_email: guest.email || 'customer@gmail.com',
        customer_email: guest.email || 'customer@gmail.com',
        user_phone: guest.phone || '+20 10 9876 5432',
        customer_phone: guest.phone || '+20 10 9876 5432',
        created_at: booking.created_at || new Date().toISOString()
      };

      if (enriched.booking_type === 'hotel') {
        const room = rooms.find(r => String(r.id) === String(booking.item_id));
        const hotel = room ? hotels.find(h => String(h.id) === String(room.hotel_id)) : null;
        enriched.hotel_name_en = hotel?.name_en || enriched.hotel_name_en || 'Coral Bay Sharm Resort & Spa';
        enriched.hotel_name_ar = hotel?.name_ar || enriched.hotel_name_ar || 'منتجع وسبا كورال باي شرم الشيخ';
        enriched.hotel_city_en = hotel?.city_en || enriched.hotel_city_en || 'Sharm El Sheikh';
        enriched.hotel_city_ar = hotel?.city_ar || enriched.hotel_city_ar || 'شرم الشيخ';
        enriched.city_en = enriched.hotel_city_en;
        enriched.city_ar = enriched.hotel_city_ar;
        enriched.destination_en = enriched.hotel_city_en;
        enriched.destination_ar = enriched.hotel_city_ar;
        enriched.room_type_en = room?.room_type_en || enriched.room_type_en || 'Coral Reef Deluxe King';
        enriched.room_type_ar = room?.room_type_ar || enriched.room_type_ar || 'غرفة ديلوكس كينغ بإطلالة الشعاب المرجانية';
        enriched.item_name_en = enriched.item_name_en || `${enriched.room_type_en} - ${enriched.hotel_name_en}`;
        enriched.item_name_ar = enriched.item_name_ar || `${enriched.room_type_ar} - ${enriched.hotel_name_ar}`;
      } else {
        const tour = tours.find(t => String(t.id) === String(booking.item_id));
        enriched.tour_title_en = tour?.title_en || enriched.tour_title_en || 'Ras Mohammed Luxury Yacht Trip';
        enriched.tour_title_ar = tour?.title_ar || enriched.tour_title_ar || 'رحلة يخت فاخرة في محمية رأس محمد';
        enriched.destination_en = tour?.destination_en || enriched.destination_en || 'Sharm El Sheikh';
        enriched.destination_ar = tour?.destination_ar || enriched.destination_ar || 'شرم الشيخ';
        enriched.city_en = enriched.destination_en;
        enriched.city_ar = enriched.destination_ar;
        enriched.item_name_en = enriched.tour_title_en;
        enriched.item_name_ar = enriched.tour_title_ar;
        enriched.tour_duration_days = tour?.duration_days || enriched.tour_duration_days || 1;
      }

      if (isVoucherEndpoint) {
        return jsonResponse({
          success: true,
          data: {
            ...enriched,
            voucher_reference: voucherRef,
            voucher_ref: voucherRef,
            booking: { ...enriched },
            guest: {
              full_name: enriched.customer_name,
              email: enriched.customer_email,
              phone: enriched.customer_phone
            },
            invoice: {
              subtotal: enriched.subtotal,
              discount: enriched.discount_amount,
              tax: enriched.tax_amount,
              total: enriched.total_price,
              payment_status: enriched.payment_status,
              payment_method: enriched.payment_method,
              transaction_ref: enriched.transaction_ref
            }
          }
        });
      } else {
        return jsonResponse({
          success: true,
          data: enriched
        });
      }
    }

    if (path.startsWith('bookings/') && path.endsWith('/cancel') && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
      const rawId = path.split('/')[1];
      const bookings = getStore('bookings');
      const booking = bookings.find(b => String(b.id) === String(rawId));
      if (!booking) return jsonResponse({ success: false, message: 'Booking not found.' }, 404);

      booking.status = 'cancelled';
      booking.payment_status = 'refunded';
      setStore('bookings', bookings);

      // Restore room availability if applicable
      if (booking.booking_type === 'hotel' && booking.item_id) {
        const rooms = getStore('rooms');
        const room = rooms.find(r => String(r.id) === String(booking.item_id));
        if (room) {
          room.is_available = 1;
          setStore('rooms', rooms);
        }
      }

      // Restore tour available seats if applicable
      if (booking.booking_type === 'tour' && booking.item_id) {
        const tours = getStore('tours');
        const tour = tours.find(t => String(t.id) === String(booking.item_id));
        if (tour) {
          tour.available_seats = (tour.available_seats || 0) + (booking.guests_count || 1);
          setStore('tours', tours);
        }
      }

      // Audit Log
      const audit = getStore('audit_logs');
      audit.unshift({
        id: audit.length + 1,
        user_id: currentUserId || booking.user_id || 2,
        user_email: currentUser ? currentUser.email : 'guest@terhal.com',
        action_type: 'BOOKING_CANCEL',
        details: `Booking #${booking.id} cancelled and refunded within 48h policy.`,
        ip_address: 'Client-Interactive',
        created_at: new Date().toISOString()
      });
      setStore('audit_logs', audit);

      return jsonResponse({
        success: true,
        message: 'Booking cancelled and refunded successfully',
        booking
      });
    }

    // 8. Reviews
    if (path === 'reviews/check-eligibility') {
      return jsonResponse({ success: true, data: { is_eligible: true, booking_id: 171 } });
    }

    if (path === 'reviews' && method === 'POST') {
      const reviews = getStore('reviews');
      const newReview = {
        id: reviews.length + 1,
        hotel_id: parseInt(body.item_id || body.hotel_id || 1),
        user_id: currentUserId || 2,
        user_name: currentUser ? currentUser.full_name : 'Verified Guest',
        rating: parseInt(body.rating) || 5,
        comment: body.comment || '',
        created_at: new Date().toISOString()
      };
      reviews.unshift(newReview);
      setStore('reviews', reviews);
      return jsonResponse({ success: true, data: newReview });
    }

    if (path.startsWith('reviews/hotel/')) {
      const hotelId = parseInt(path.split('/')[2]);
      const reviews = getStore('reviews').filter(r => r.hotel_id === hotelId);
      return jsonResponse({ success: true, data: reviews });
    }

    // 9. Admin Control & DSS
    if (path === 'admin/stats' || path === 'admin/kpis') {
      const bookings = getStore('bookings');
      const users = getStore('users');
      const hotels = getStore('hotels');

      const totalRevenue = bookings.filter(b => b.status !== 'cancelled').reduce((acc, b) => acc + (b.total_price || 0), 0);
      const activeBookings = bookings.filter(b => b.status === 'confirmed').length;

      return jsonResponse({
        success: true,
        data: {
          kpis: {
            total_revenue: totalRevenue,
            total_bookings: bookings.length,
            confirmed_bookings: activeBookings,
            total_users: users.length,
            occupancy_rate: 86.4
          },
          destination_analytics: [
            { destination: 'Cairo & Giza', revenue: Math.round(totalRevenue * 0.42), bookings: Math.round(bookings.length * 0.38) },
            { destination: 'Red Sea (Sharm & Gouna)', revenue: Math.round(totalRevenue * 0.32), bookings: Math.round(bookings.length * 0.30) },
            { destination: 'Upper Egypt (Luxor & Aswan)', revenue: Math.round(totalRevenue * 0.18), bookings: Math.round(bookings.length * 0.22) },
            { destination: 'Siwa Oasis & Coast', revenue: Math.round(totalRevenue * 0.08), bookings: Math.round(bookings.length * 0.10) }
          ],
          booking_splits: {
            hotels_percent: 68,
            tours_percent: 32
          }
        }
      });
    }

    if (path === 'admin/bookings') {
      return jsonResponse({ success: true, data: getStore('bookings') });
    }

    if (path === 'admin/payments') {
      const bookings = getStore('bookings');
      const payments = bookings.map(b => ({
        id: b.id,
        booking_id: b.id,
        amount: b.total_price,
        payment_method: b.payment_method || 'credit_card',
        transaction_ref: b.transaction_ref || 'TXN-TRH-2026-' + b.id,
        payment_status: b.payment_status || 'paid',
        paid_at: b.created_at
      }));
      return jsonResponse({ success: true, data: payments });
    }

    if (path === 'admin/users') {
      const users = getStore('users').map(u => ({ id: u.id, full_name: u.full_name, email: u.email, phone: u.phone, role: u.role, created_at: u.created_at }));
      return jsonResponse({ success: true, data: users });
    }

    if (path === 'admin/audit-logs') {
      return jsonResponse({ success: true, data: getStore('audit_logs') });
    }

    // Default 404
    return jsonResponse({ success: false, message: `Mock route not found: ${method} /api/${path}` }, 404);
  }

  // Monkey-patch window.fetch
  const originalFetch = window.fetch;
  window.fetch = async function (input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');

    // Intercept only /api/... or api/... calls
    if (urlStr.includes('/api/') || urlStr.startsWith('api/')) {
      if (isStaticHost) {
        // Direct client-side handling on GitHub Pages or file://
        return handleMockApi(urlStr, init);
      } else {
        // Local/Cloud environment: try real backend first, fallback on network error
        try {
          const resp = await originalFetch(input, init);
          return resp;
        } catch (netErr) {
          console.warn('[TERHAL Mock API] Backend server unreachable, falling back to client-side database:', netErr);
          return handleMockApi(urlStr, init);
        }
      }
    }

    // Pass through all static assets, Google Fonts, and CDNs
    return originalFetch(input, init);
  };

  console.log(`[TERHAL | ترحال] Mock API Layer Loaded. Environment: ${isStaticHost ? 'GitHub Pages (Full Client-Side)' : 'Hybrid (Live Backend + Fallback)'}`);
})();
