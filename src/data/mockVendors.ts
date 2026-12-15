import { Vendor, VendorCategory, CategoryInfo } from '../types/vendorTypes';

export const VENDOR_CATEGORIES: CategoryInfo[] = [
  { id: 'caterer', name: 'Catering', icon: '🍽️', description: 'Gourmet buffets, live counters & custom menus' },
  { id: 'photographer', name: 'Photography', icon: '📸', description: 'Cinematic portraits, candid shots & drone coverage' },
  { id: 'decorator', name: 'Decoration', icon: '🎨', description: 'Theme setups, floral arches & ambient lighting' },
  { id: 'dj', name: 'DJ & Music', icon: '🎵', description: 'High-energy DJs, live bands & sound setups' },
  { id: 'makeup', name: 'Makeup Artist', icon: '💄', description: 'Bridal, party & glam makeup specialists' },
  { id: 'venue', name: 'Venues', icon: '🏛️', description: 'Banquet halls, lawns, rooftop cafes & resorts' },
  { id: 'planner', name: 'Event Planner', icon: '📋', description: 'End-to-end event execution & management' },
  { id: 'bakery', name: 'Bakery & Cakes', icon: '🧁', description: 'Custom multi-tier cakes & dessert tables' },
  { id: 'sound', name: 'Sound & Lighting', icon: '💡', description: 'Stage lighting, LED screens & AV systems' },
];

export const MOCK_VENDORS: Vendor[] = [
  {
    id: 'v-cat-01',
    name: 'Royal Feast Caterers',
    category: 'caterer',
    title: 'North & South Indian Gourmet Buffet & Live Counters',
    rating: 4.9,
    reviewCount: 128,
    location: 'Andheri West',
    city: 'Mumbai',
    startingPrice: 18000,
    description: 'Premier catering service with 12+ years of culinary experience. We specialize in lavish multi-cuisine buffets, interactive live chaat counters, authentic tandoori preparations, and handcrafted dessert stations for up to 1,000 guests.',
    services: [
      'Multi-cuisine Buffet (North, South, Chinese, Continental)',
      'Live Chaat & Mocktail Bar',
      'Tableware, Crockery & Uniformed Waitstaff Included',
      'Customized Veg / Non-Veg Menu Options',
      'Live BBQ & Tandoori Counter'
    ],
    photos: [
      'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1000'
    ],
    verified: true,
    featured: true,
    availability: ['2026-08-15', '2026-08-20', '2026-08-25', '2026-09-01', '2026-09-10'],
    contactPhone: '+91 98201 44520',
    contactEmail: 'orders@royalfeast.com',
    eventTypes: ['Birthday', 'Wedding', 'Corporate', 'Anniversary'],
    packages: [
      {
        id: 'pkg-cat-basic',
        tier: 'Basic',
        name: 'Essential Celebration Buffet',
        price: 18000,
        description: 'Ideal for small intimate gatherings up to 40 guests.',
        features: ['2 Starters', '3 Main Course Dishes', 'Dal & Rice Selection', '2 Desserts', 'Basic Crockery & Serving Staff'],
        maxGuests: 40
      },
      {
        id: 'pkg-cat-std',
        tier: 'Standard',
        name: 'Grand Party Package',
        price: 35000,
        description: 'Best seller for birthdays & anniversaries up to 80 guests.',
        features: ['4 Starters (Veg/Non-Veg)', '5 Main Course Dishes', 'Live Mocktail & Drinks Bar', '3 Gourmet Desserts', 'Complete Crockery & Staff'],
        maxGuests: 80
      },
      {
        id: 'pkg-cat-prem',
        tier: 'Premium',
        name: 'Royal Banquet Feast',
        price: 65000,
        description: 'Luxury multi-cuisine spread for weddings & corporate events up to 150 guests.',
        features: ['6 Starters + 2 Live Counters', '7 Main Course Dishes', 'Live Tandoor & Pasta Counter', '5 Premium Desserts', 'VIP Buffet Setup & Uniformed Servers'],
        maxGuests: 150
      }
    ],
    reviews: [
      {
        id: 'rev-cat-1',
        userId: 'u-101',
        userName: 'Aarav Mehta',
        rating: 5,
        comment: 'Royal Feast catered my daughter\'s 1st birthday! The live pasta counter was a hit with the guests. Food was piping hot and super delicious.',
        date: '2026-07-14',
        eventName: 'Birthday Celebration'
      },
      {
        id: 'rev-cat-2',
        userId: 'u-102',
        userName: 'Priya Sharma',
        rating: 5,
        comment: 'Professional team and excellent taste. They handled 100+ guests effortlessly!',
        date: '2026-06-22',
        eventName: 'Anniversary Party'
      }
    ]
  },
  {
    id: 'v-photo-01',
    name: 'Luminary Lens Studios',
    category: 'photographer',
    title: 'Candid Photography, 4K Cinematic Reels & Drone Shots',
    rating: 4.95,
    reviewCount: 94,
    location: 'Bandra West',
    city: 'Mumbai',
    startingPrice: 15000,
    description: 'Award-winning photo studio specializing in emotional candid moments, vibrant color grading, high-definition cinematic reels, and aerial drone cinematography for weddings and milestone celebrations.',
    services: [
      'Candid & Traditional Photography',
      'Cinematic 4K Video Teaser & Highlight Reel',
      'Aerial Drone Photography & Videography',
      'Pre-wedding & Birthday Concept Shoots',
      'Edited High-Res Gallery + Hardbound Album'
    ],
    photos: [
      'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1000'
    ],
    verified: true,
    featured: true,
    availability: ['2026-08-12', '2026-08-18', '2026-08-22', '2026-09-05'],
    contactPhone: '+91 97690 11234',
    contactEmail: 'contact@luminarylens.in',
    eventTypes: ['Birthday', 'Wedding', 'Pre-Wedding', 'Anniversary'],
    packages: [
      {
        id: 'pkg-photo-basic',
        tier: 'Basic',
        name: 'Event Essentials Package',
        price: 15000,
        description: 'Single photographer for up to 4 hours coverage.',
        features: ['1 Senior Candid Photographer', '4 Hours Coverage', '200+ Color Edited Photos', 'Online Cloud Album Access'],
        durationHours: 4
      },
      {
        id: 'pkg-photo-std',
        tier: 'Standard',
        name: 'Full Event Coverage + Reel',
        price: 28000,
        description: 'Popular package for full evening birthdays & sangeets.',
        features: ['1 Candid Photographer + 1 Videographer', '6 Hours Coverage', 'Instagram Reel (60s)', '350+ Edited Photos', 'Raw Footage Access'],
        durationHours: 6
      },
      {
        id: 'pkg-photo-prem',
        tier: 'Premium',
        name: 'Cinematic Grand Experience',
        price: 52000,
        description: 'Full day luxury wedding/event coverage with drone footage.',
        features: ['2 Photographers + 2 Videographers', 'Drone Aerial Shots', '4K Cinematic Film (3-5 mins)', 'Premium Photobook Album', 'Full Raw Data Delivery'],
        durationHours: 10
      }
    ],
    reviews: [
      {
        id: 'rev-photo-1',
        userId: 'u-103',
        userName: 'Rohan Kapoor',
        rating: 5,
        comment: 'The team captured the spirit of our party so naturally! The Insta reel went viral among our friends.',
        date: '2026-07-28',
        eventName: '25th Birthday Bash'
      }
    ]
  },
  {
    id: 'v-dec-01',
    name: 'Aura Theme Decorators',
    category: 'decorator',
    title: 'Custom Balloon Backdrops, Floral Arches & Fairy Lights',
    rating: 4.8,
    reviewCount: 76,
    location: 'South Delhi',
    city: 'Delhi',
    startingPrice: 12000,
    description: 'Transforming space into magical wonderlands! Aura Decorators offers customized theme setups, modern organic balloon arches, neon signage, fresh floral backdrops, and luxury LED stage lighting.',
    services: [
      'Customized Theme Backdrops (Boho, Vintage, Neon, Kids Themes)',
      'Fresh Floral & Silk Flower Installations',
      'Organic Balloon Garlands & Photo Booth Corners',
      'Fairy Light Tunnels & Ambient Uplighting',
      'Welcome Arch & Table Centerpieces'
    ],
    photos: [
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000'
    ],
    verified: true,
    featured: false,
    availability: ['2026-08-14', '2026-08-19', '2026-08-28', '2026-09-02'],
    contactPhone: '+91 99100 88210',
    contactEmail: 'hello@auradecor.com',
    eventTypes: ['Birthday', 'Baby Shower', 'Wedding', 'Anniversary'],
    packages: [
      {
        id: 'pkg-dec-basic',
        tier: 'Basic',
        name: 'Chic Photo Booth Corner',
        price: 12000,
        description: 'Standard backdrop with balloons & neon text sign.',
        features: ['8x8 ft Backdrop with Neon Sign', 'Organic Balloon Garland (200 balloons)', 'LED Flood Lights', 'Welcome Board Stand']
      },
      {
        id: 'pkg-dec-std',
        tier: 'Standard',
        name: 'Grand Theme Party Setup',
        price: 25000,
        description: 'Full hall decoration for birthdays and receptions.',
        features: ['10x12 ft Custom Theme Backdrop', 'Balloon Arch + Floral Accents', 'Table Centerpieces (up to 10 tables)', 'Entrance Arch & Red Carpet', 'Fairy Lights Setup']
      },
      {
        id: 'pkg-dec-prem',
        tier: 'Premium',
        name: 'Luxury Destination Decor',
        price: 55000,
        description: 'Comprehensive luxury setup for weddings & grand Galas.',
        features: ['Stage Backdrop with Real Fresh Flowers', 'Ceiling Drapes & Chandelier Lighting', 'VIP Lounge Decor', 'Photobooth & Prop Station', '3D Cutout Theme Props']
      }
    ],
    reviews: [
      {
        id: 'rev-dec-1',
        userId: 'u-104',
        userName: 'Sanya Malhotra',
        rating: 5,
        comment: 'Stunning decorations! The aesthetic was super aesthetic and matched our theme perfectly.',
        date: '2026-07-02',
        eventName: 'Sweet 16 Party'
      }
    ]
  },
  {
    id: 'v-dj-01',
    name: 'DJ Beats & Groove Machine',
    category: 'dj',
    title: 'High Energy DJ, JBL Sound Systems & Intelligent Lighting',
    rating: 4.88,
    reviewCount: 112,
    location: 'Indiranagar',
    city: 'Bengaluru',
    startingPrice: 10000,
    description: 'Keep your dance floor packed all night! DJ Beats brings top-tier club mixes, Bollywood chartbusters, Commercial EDM, and Retro classics along with concert-grade JBL sound setups and smoke machines.',
    services: [
      'Versatile Genre Mixing (Bollywood, Punjabi, EDM, Commercial)',
      'Concert-Grade Sound Systems (JBL / RCF)',
      'Intelligent Moving Head Stage Lights & Fog Machine',
      'Wireless Mics for Speeches & Host Coordination',
      'Interactive MC / Hype Man Available'
    ],
    photos: [
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1571266028243-e4733b0f0bb1?auto=format&fit=crop&q=80&w=1000'
    ],
    verified: true,
    featured: true,
    availability: ['2026-08-11', '2026-08-17', '2026-08-24', '2026-09-04'],
    contactPhone: '+91 98450 33921',
    contactEmail: 'bookings@djbeatsgroove.com',
    eventTypes: ['Birthday', 'Sangeet', 'Corporate', 'After Party'],
    packages: [
      {
        id: 'pkg-dj-basic',
        tier: 'Basic',
        name: 'House Party Setup',
        price: 10000,
        description: 'Ideal for indoor home or small hall parties up to 40 guests.',
        features: ['DJ Performance (3 Hours)', 'Dual JBL Powered Speakers', 'Basic Party Lights', '2 Wireless Microphones'],
        durationHours: 3
      },
      {
        id: 'pkg-dj-std',
        tier: 'Standard',
        name: 'Club Experience Setup',
        price: 18000,
        description: 'Full party setup with bass subwoofers and fog effects.',
        features: ['DJ Performance (5 Hours)', '2 Top Speakers + 1 Bass Subwoofer', '4 Moving Head Stage Lights', 'Smoke / Fog Machine', 'Custom Music Request List'],
        durationHours: 5
      },
      {
        id: 'pkg-dj-prem',
        tier: 'Premium',
        name: 'Concert & Wedding Blast',
        price: 32000,
        description: 'Heavy sound system & live percussionist/dhol combo.',
        features: ['DJ + Live Dhol Player', 'Concert Sound System (4 Tops + 2 Subs)', 'Laser Light Show & Cold Pyro FX', 'Truss Stage Structure', 'Unlimited Hours'],
        durationHours: 8
      }
    ],
    reviews: [
      {
        id: 'rev-dj-1',
        userId: 'u-105',
        userName: 'Vikram Nair',
        rating: 5,
        comment: 'Unbelievable energy! He kept the crowd dancing nonstop till 2 AM. Highly recommend!',
        date: '2026-06-18',
        eventName: 'Cocktail Night'
      }
    ]
  },
  {
    id: 'v-mu-01',
    name: 'Glamour Touch Makeup Studio',
    category: 'makeup',
    title: 'HD Airbrush Makeup & Hair Styling by Celebrity Artists',
    rating: 4.9,
    reviewCount: 65,
    location: 'Koramangala',
    city: 'Bengaluru',
    startingPrice: 8000,
    description: 'Enhancing your natural radiance! Certified by international beauty academies, Glamour Touch provides HD airbrush makeup, elegant saree draping, hairstyling, and party makeover services at venue/home.',
    services: [
      'HD & Airbrush Makeup Application',
      'Advanced Hair Styling & Extensions',
      'Saree & Dupatta Draping',
      'Eyelash Extensions & Contact Lenses',
      'On-Location Doorstep Service'
    ],
    photos: [
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1000'
    ],
    verified: true,
    featured: false,
    availability: ['2026-08-16', '2026-08-21', '2026-08-30'],
    contactPhone: '+91 97312 99014',
    contactEmail: 'glamour@touchmakeup.com',
    eventTypes: ['Birthday', 'Wedding', 'Sangeet', 'Party'],
    packages: [
      {
        id: 'pkg-mu-basic',
        tier: 'Basic',
        name: 'Party Glam Look',
        price: 8000,
        description: 'Single high-definition party makeup look.',
        features: ['HD Party Makeup', 'Basic Hair Styling', 'Lashes & Outfit Draping', 'Premium Brands (MAC, Huda, NARS)']
      },
      {
        id: 'pkg-mu-std',
        tier: 'Standard',
        name: 'Host & Family Combo',
        price: 15000,
        description: 'Makeup for birthday host plus 2 relatives.',
        features: ['1 Signature HD Airbrush Look', '2 Party Guest Looks', 'Complete Hair Styling', 'Touch-up Kit Included']
      },
      {
        id: 'pkg-mu-prem',
        tier: 'Premium',
        name: 'Royal Bridal & Event Glam',
        price: 28000,
        description: 'Full bridal makeover with trial session and helper artist.',
        features: ['Airbrush Waterproof Makeup', 'Trial Session', 'Hairstyling with Accessories', 'Draping + Nails', 'Full Day On-call Touchups']
      }
    ],
    reviews: [
      {
        id: 'rev-mu-1',
        userId: 'u-106',
        userName: 'Neha Gupta',
        rating: 5,
        comment: 'She understood exactly what look I wanted for my reception. Flawless and lasted all night without creasing!',
        date: '2026-07-20',
        eventName: 'Reception Glam'
      }
    ]
  },
  {
    id: 'v-ven-01',
    name: 'Grand Horizon Banquet & Rooftop Lawn',
    category: 'venue',
    title: 'AC Banquet Hall & Open Air Skyline Terrace (Cap 250)',
    rating: 4.85,
    reviewCount: 140,
    location: 'Connaught Place',
    city: 'Delhi',
    startingPrice: 35000,
    description: 'Located in the heart of Delhi, Grand Horizon offers a magnificent air-conditioned banquet hall coupled with a open-air rooftop terrace overlooking the city skyline. Perfect for birthdays, engagements, and corporate galas.',
    services: [
      'AC Indoor Hall + Outdoor Rooftop Lawn',
      'In-house Catering & Bar License Available',
      'Valet Parking for 100+ Cars',
      'Bridal Dressing Room & Power Backup',
      'Sound & Ambient Lighting Pre-installed'
    ],
    photos: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1561501878-a7346513475a?auto=format&fit=crop&q=80&w=1000'
    ],
    verified: true,
    featured: true,
    availability: ['2026-08-13', '2026-08-23', '2026-08-27', '2026-09-08'],
    contactPhone: '+91 98110 55432',
    contactEmail: 'events@grandhorizon.in',
    eventTypes: ['Birthday', 'Wedding', 'Corporate', 'Anniversary'],
    packages: [
      {
        id: 'pkg-ven-basic',
        tier: 'Basic',
        name: 'Rooftop Lounge Rental',
        price: 35000,
        description: 'Rooftop space rental for 4 hours (up to 60 guests).',
        features: ['4 Hours Venue Access', 'Rooftop Area Only', 'Standard Seating Chairs & Tables', 'Generator Power Backup', 'Cleaning Staff'],
        maxGuests: 60,
        durationHours: 4
      },
      {
        id: 'pkg-ven-std',
        tier: 'Standard',
        name: 'Full Banquet Hall Booking',
        price: 65000,
        description: 'Complete AC Banquet hall rental for 6 hours (up to 150 guests).',
        features: ['6 Hours Hall Rental', 'AC Indoor Hall + Sound System', 'Stage Setup (20x10 ft)', 'Valet Parking Team', '2 VIP Changing Rooms'],
        maxGuests: 150,
        durationHours: 6
      },
      {
        id: 'pkg-ven-prem',
        tier: 'Premium',
        name: 'Grand Skyline Experience',
        price: 110000,
        description: 'Exclusive use of both Indoor AC Hall and Outdoor Rooftop Lawn.',
        features: ['Full Day Access (12 Hours)', 'Indoor + Rooftop Combined (Cap 250)', 'Complimentary Deluxe Suite Room', 'Dedicated Event Coordinator', 'Full Sound & Stage Rigging'],
        maxGuests: 250,
        durationHours: 12
      }
    ],
    reviews: [
      {
        id: 'rev-ven-1',
        userId: 'u-107',
        userName: 'Karan Joshi',
        rating: 5,
        comment: 'The rooftop view at night is mesmerizing! Our guests loved the ambiance and valet parking was smooth.',
        date: '2026-07-10',
        eventName: 'Corporate Annual Meet'
      }
    ]
  },
  {
    id: 'v-plan-01',
    name: 'Celebrations Unlimited Event Planners',
    category: 'planner',
    title: 'Complete Event Management, Vendor Logistics & On-site Crew',
    rating: 4.92,
    reviewCount: 58,
    location: 'Jubilee Hills',
    city: 'Hyderabad',
    startingPrice: 20000,
    description: 'Sit back and enjoy your own event! Celebrations Unlimited handles everything from theme conceptualization, vendor coordination, budget tracking, guest hospitality, to flawless execution on event day.',
    services: [
      'End-to-End Event Conceptualization & Timeline',
      'Vendor Procurement & Price Negotiation',
      'On-site Event Day Execution Team (3-5 Coordinators)',
      'Guest Check-in & Ushering Management',
      'Budget Optimization & Post-event Audit'
    ],
    photos: [
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=1000'
    ],
    verified: true,
    featured: false,
    availability: ['2026-08-15', '2026-08-22', '2026-09-02'],
    contactPhone: '+91 99890 12345',
    contactEmail: 'plan@celebrationsunlimited.com',
    eventTypes: ['Birthday', 'Wedding', 'Corporate', 'Anniversary'],
    packages: [
      {
        id: 'pkg-plan-basic',
        tier: 'Basic',
        name: 'Day-of Coordination',
        price: 20000,
        description: '2 Coordinators on-site to run your event schedule smoothly.',
        features: ['2 Dedicated Event Coordinators', 'Day-of Timeline Management', 'Vendor Arrival Tracking', 'Guest RSVP Verification']
      },
      {
        id: 'pkg-plan-std',
        tier: 'Standard',
        name: 'Partial Event Planning',
        price: 40000,
        description: 'Planning assistance 2 weeks prior + full event day execution.',
        features: ['Vendor Matching & Booking Assistance', '4 On-site Coordinators', 'Decor & Catering Supervision', 'Gift & Hospitality Desk']
      },
      {
        id: 'pkg-plan-prem',
        tier: 'Premium',
        name: 'Turnkey Luxury Event Management',
        price: 85000,
        description: 'Complete 360-degree event planning from scratch.',
        features: ['Complete Event Design & Theme Conceptualization', 'Full Vendor Negotiation & Management', '6 Crew Members On-Site', 'VIP Transport & Hotel Logistics', 'Post Event Settlement']
      }
    ],
    reviews: [
      {
        id: 'rev-plan-1',
        userId: 'u-108',
        userName: 'Divya Reddy',
        rating: 5,
        comment: 'They saved us so much money on catering and decor! Everything started right on time.',
        date: '2026-06-30',
        eventName: '50th Birthday Party'
      }
    ]
  },
  {
    id: 'v-bake-01',
    name: 'Sweet Artizan Custom Cakes',
    category: 'bakery',
    title: 'Custom Multi-Tier Fondant Cakes & Luxury Dessert Tables',
    rating: 4.96,
    reviewCount: 82,
    location: 'Powell Street',
    city: 'Mumbai',
    startingPrice: 3500,
    description: 'Custom baked art! We craft show-stopping birthday cakes, wedding multi-tier centerpieces, customized cupcakes, macaron towers, and dessert bars tailored to your event theme.',
    services: [
      'Custom Tiered Fondant & Cream Cakes',
      'Themed Cupcakes & Cake Pops',
      'Eggless & Gluten-Free Options Available',
      'Dessert Table Setup & Floral Styling',
      'Temperature-Controlled Venue Delivery'
    ],
    photos: [
      'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=1000'
    ],
    verified: true,
    featured: false,
    availability: ['2026-08-10', '2026-08-14', '2026-08-20', '2026-08-25'],
    contactPhone: '+91 98200 98765',
    contactEmail: 'order@sweetartizan.com',
    eventTypes: ['Birthday', 'Baby Shower', 'Wedding', 'Anniversary'],
    packages: [
      {
        id: 'pkg-bake-basic',
        tier: 'Basic',
        name: 'Theme Designer Cake (2 kg)',
        price: 3500,
        description: '2kg custom cream/fondant cake delivered to venue.',
        features: ['2kg Custom Design Cake', 'Customized Name Topper', 'Choice of 12 Gourmet Flavors', 'Safe Venue Delivery']
      },
      {
        id: 'pkg-bake-std',
        tier: 'Standard',
        name: '2-Tier Cake + Cupcake Set',
        price: 7500,
        description: '3.5kg 2-tier cake + 12 themed cupcakes.',
        features: ['3.5kg 2-Tier Designer Cake', '12 Matching Theme Cupcakes', 'Sparkler Candle Set', 'Free Delivery within City']
      },
      {
        id: 'pkg-bake-prem',
        tier: 'Premium',
        name: 'Grand Dessert Table Experience',
        price: 18000,
        description: '3-tier cake + full dessert bar setup for 50 guests.',
        features: ['3-Tier Luxury Cake (5kg)', '24 Cupcakes + 20 Macarons', 'Cake Pops & Jar Desserts', 'Dessert Table Styling & Stand Rental']
      }
    ],
    reviews: [
      {
        id: 'rev-bake-1',
        userId: 'u-109',
        userName: 'Meera Shah',
        rating: 5,
        comment: 'The cake was not only drop-dead gorgeous but tasted incredible! Belgian chocolate flavor is a must-try.',
        date: '2026-07-25',
        eventName: '1st Birthday'
      }
    ]
  }
];
