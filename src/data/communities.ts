export interface InterestCommunity {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  seoKeywords: string[];
}

export interface CityHub {
  id: string;
  slug: string;
  name: string;
  state: string;
  subCities?: string[];
  status: 'HQ' | 'FLAGSHIP' | 'ACTIVE';
  proofHighlights: string[];
}

export interface NewVertical {
  id: 'talent_artist' | 'travel_trips' | 'city_experiences' | 'career_connect';
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  launchCity?: string;
  audience: 'Students & Creators' | 'Students & Travelers' | 'City Youth' | 'Students & Hiring Brands';
}

export const INTEREST_COMMUNITIES: InterestCommunity[] = [
  {
    id: 'main',
    slug: 'main-community',
    name: 'Main Community',
    tagline: 'Pan-India Student Ecosystem Hub',
    description: 'Central announcements, paid brand campaigns, campus ambassador drops, and national youth opportunities.',
    seoKeywords: ['indian student community', 'college opportunities india', 'paid student gigs india'],
  },
  {
    id: 'hackathon',
    slug: 'hackathon',
    name: 'Hackathon',
    tagline: 'Builders, Coders & AI Innovators',
    description: 'College hackathons, AI workshops (Gemini, AWS Builder, Dell/HP AI), and developer community challenges.',
    seoKeywords: ['college hackathon community india', 'student developer community india', 'ai workshops for students'],
  },
  {
    id: 'creators',
    slug: 'creators',
    name: 'Creators',
    tagline: 'Campus Reel Makers & Storytellers',
    description: 'Paid creator briefs, smartphone filmmaking masterclasses (Vivo, Oppo), and campus UGC campaigns (Sheinverse, Max Protein, Bombay Shaving Co.).',
    seoKeywords: ['college influencer community india', 'student creator network india', 'gen z ugc creators'],
  },
  {
    id: 'linkedin',
    slug: 'linkedin',
    name: 'LinkedIn',
    tagline: 'Personal Branding & Career Growth',
    description: 'Campus leadership branding, certifications (IIM Bangalore SWAYAM, Wadhwani, IDFC First Academy), and recruitment readiness.',
    seoKeywords: ['student linkedin community india', 'college career network india', 'student personal branding'],
  },
  {
    id: 'anime',
    slug: 'anime',
    name: 'Anime',
    tagline: 'Cosplay, Screenings & Fandoms',
    description: 'Anime watch-parties, Comic Con promotions, and fan-driven RSVPs (2,500+ RSVPs for Zee Cafe Anime Fest).',
    seoKeywords: ['indian anime community colleges', 'anime fest india students', 'comic con youth promotions'],
  },
  {
    id: 'gaming',
    slug: 'gaming',
    name: 'Gaming',
    tagline: 'Collegiate Esports & LAN Arenas',
    description: 'Multi-city LAN tournaments and esports leagues with Dell Alienware, ASUS ROG, Acer, HP Omen, Jio Blast Valorant, and Global Esports Federation.',
    seoKeywords: ['college gaming community india', 'collegiate esports india', 'campus gaming tournament organizers'],
  },
  {
    id: 'dhh',
    slug: 'dhh',
    name: 'DHH (Desi Hip-Hop)',
    tagline: 'Underground Music, Cyphers & Live Gigs',
    description: 'Student rappers, beatmakers, cypher nights, concert volunteering (Diljit Dosanjh), and live cultural showcases.',
    seoKeywords: ['desi hip hop college community', 'dhh student artists india', 'campus music events india'],
  },
];

export const STATE_CITY_HUBS: CityHub[] = [
  {
    id: 'mumbai',
    slug: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    status: 'FLAGSHIP',
    proofHighlights: [
      '27+ active campus networks (IIT Bombay Mood Indigo, KJ Somaiya, Welingkar, Thakur, DY Patil, Bhavans, Mithibai/SNDT)',
      'Sheinverse IIT Mood Indigo (30+ creators, 100K+ reach), IDFC First Academy (500+ certified), Finitee (1,000+ acquisitions)',
      'Launch city for Genzverse City Experiences & Standup Show Management',
    ],
  },
  {
    id: 'gujarat',
    slug: 'gujarat',
    name: 'Gujarat',
    state: 'Gujarat',
    subCities: ['Surat', 'Ahmedabad', 'Vadodara'],
    status: 'HQ',
    proofHighlights: [
      'Genzverse HQ in Surat with deep networks across Ahmedabad & Vadodara',
      'WPL Speed Queen Surat (300+ participants), ISPL Season 3 (300+ tickets, 60K+ views), IPL Gujarat Titans (7+ colleges, 25K–45K reach)',
      'HP Omen Tour (2,400+ students), ASUS ROG, Dell Gaming, AECC, Seed Education, Standup Shows',
    ],
  },
  {
    id: 'delhi',
    slug: 'delhi',
    name: 'Delhi NCR',
    state: 'Delhi',
    subCities: ['Delhi', 'Gurugram', 'Ghaziabad', 'Faridabad'],
    status: 'FLAGSHIP',
    proofHighlights: [
      'Top ambassador payouts in network (₹1,69,107 & ₹97,000+ earned by DU & IPU leaders)',
      'Samsung S26 & AI Workshops, Dell Alienware, ASUS ROG, QS & StudyIn Fairs, Jio Finance',
    ],
  },
  {
    id: 'pune',
    slug: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    status: 'FLAGSHIP',
    proofHighlights: [
      'ASUS ROG (2 stops including Vijay Sales), Sadak Suraksha 2026 activation, Bombay Shaving Co., QS & StudyIn Fairs',
    ],
  },
  {
    id: 'bangalore',
    slug: 'bangalore',
    name: 'Bengaluru',
    state: 'Karnataka',
    status: 'FLAGSHIP',
    proofHighlights: [
      'Dell Alienware Gaming, Sadak Suraksha Reloaded, Yippee! Creator Wave, QS & StudyIn Fairs, IIM-B SWAYAM',
    ],
  },
  {
    id: 'hyderabad',
    slug: 'hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    subCities: ['Hyderabad', 'Secunderabad', 'Ranga Reddy'],
    status: 'ACTIVE',
    proofHighlights: [
      'Dell Alienware (Secunderabad), Ranga Reddy Risers TG20 (12 creators, 10 colleges), Yippee!, QS & StudyIn Fairs',
    ],
  },
  {
    id: 'punjab',
    slug: 'punjab',
    name: 'Punjab & Chandigarh',
    state: 'Punjab',
    subCities: ['Chandigarh', 'Ludhiana'],
    status: 'ACTIVE',
    proofHighlights: [
      'Vivo Creator Masterclass (60+ creators), StudyIn Fair (Taj Chandigarh), active Ludhiana & Tri-city ambassadors',
    ],
  },
  {
    id: 'jaipur',
    slug: 'jaipur',
    name: 'Jaipur',
    state: 'Rajasthan',
    status: 'ACTIVE',
    proofHighlights: [
      'Vivo Creator Workshop (60+ students), US Polo Store Opening, StudyIn Fair, active college POCs',
    ],
  },
  {
    id: 'west-bengal',
    slug: 'west-bengal',
    name: 'West Bengal (Kolkata)',
    state: 'West Bengal',
    subCities: ['Kolkata'],
    status: 'ACTIVE',
    proofHighlights: [
      'Reliance Digital AI Workshops, QS Study Abroad Fair (2024–25), StudyIn Fair (The Park Kolkata)',
    ],
  },
  {
    id: 'assam',
    slug: 'assam',
    name: 'Assam (Guwahati)',
    state: 'Assam',
    subCities: ['Guwahati'],
    status: 'ACTIVE',
    proofHighlights: [
      'Royal Enfield 5-College Expedition (Guwahati), Sadak Suraksha Awareness, Cotton University Regional Leads',
    ],
  },
  {
    id: 'goa',
    slug: 'goa',
    name: 'Goa',
    state: 'Goa',
    status: 'ACTIVE',
    proofHighlights: [
      'Active regional student POCs & flagship destination hub for Genzverse Trip Planning & Travel Experiences',
    ],
  },
];

export const NEW_VERTICALS: NewVertical[] = [
  {
    id: 'talent_artist',
    slug: 'talent-artist-management',
    title: 'Talent & Artist Management',
    shortTitle: 'Talent & Artists',
    tagline: 'Singers, Dancers, Musicians, DHH Artists & Performers',
    description: 'We help campus artists build their personal brand, market their craft, manage bookings, and land paid stages across college fests and city gigs.',
    audience: 'Students & Creators',
  },
  {
    id: 'travel_trips',
    slug: 'trip-planning-travel',
    title: 'Trip Planning & Travel Experiences',
    shortTitle: 'Student Trips',
    tagline: 'Curated Student Group Trips & Travel Communities',
    description: 'Student-friendly group itineraries so you never miss a trip for lack of a crew—meet new peers, explore Goa, mountains, and weekend getaways safely.',
    audience: 'Students & Travelers',
  },
  {
    id: 'city_experiences',
    slug: 'city-experiences',
    title: 'Genzverse City Experiences',
    shortTitle: 'City Experiences',
    tagline: 'Curated IRL Meetups, Events & Exclusive Merch',
    description: 'Starting with Mumbai—intimate, high-energy curated experiences, secret gigs, brand collabs, and IRL plans that turn online communities into real crews.',
    launchCity: 'Mumbai',
    audience: 'City Youth',
  },
  {
    id: 'career_connect',
    slug: 'career-recruitment-connect',
    title: 'Career & Recruitment Connect',
    shortTitle: 'Careers & Hiring',
    tagline: 'Direct Internships & Full-Time Roles via Brand Partners',
    description: 'Connecting ambitious students from our network directly with partner brands and startups actively hiring interns and full-time freshers.',
    audience: 'Students & Hiring Brands',
  },
];

export const WHATSAPP_OFFICIAL_URL = 'https://wa.me/919316106151';
export const SITE_BASE_URL = (import.meta as any).env?.VITE_SITE_URL || 'https://genzverse.space';
