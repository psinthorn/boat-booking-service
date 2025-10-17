// Thailand Tourism Locations Configuration
export interface ThailandLocation {
  id: string;
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  province: string;
  region: string;
  description: string;
  popularTours: string[];
  icon: string;
}

export const THAILAND_TOURISM_LOCATIONS: ThailandLocation[] = [
  {
    id: 'koh-samui',
    name: 'Koh Samui',
    displayName: 'Koh Samui, Surat Thani',
    latitude: 9.5018,
    longitude: 100.0014,
    province: 'Surat Thani',
    region: 'Gulf of Thailand',
    description: 'Popular island destination with beautiful beaches and marine national parks',
    popularTours: ['Island Hopping', 'Ang Thong Marine Park', 'Fishing Tours', 'Sunset Cruises'],
    icon: '🏝️'
  },
  {
    id: 'phuket',
    name: 'Phuket',
    displayName: 'Phuket, Andaman Sea',
    latitude: 7.8804,
    longitude: 98.3923,
    province: 'Phuket',
    region: 'Andaman Sea',
    description: 'Thailand\'s largest island with world-class beaches and diving sites',
    popularTours: ['Phi Phi Islands', 'James Bond Island', 'Similan Islands', 'Big Buddha'],
    icon: '🌴'
  },
  {
    id: 'krabi',
    name: 'Krabi',
    displayName: 'Krabi, Andaman Coast',
    latitude: 8.0863,
    longitude: 98.9063,
    province: 'Krabi',
    region: 'Andaman Sea',
    description: 'Dramatic limestone cliffs and pristine beaches on the Andaman coast',
    popularTours: ['4 Islands Tour', 'Railay Beach', 'Emerald Pool', 'Tiger Cave Temple'],
    icon: '⛰️'
  },
  {
    id: 'koh-phi-phi',
    name: 'Koh Phi Phi',
    displayName: 'Koh Phi Phi, Krabi',
    latitude: 7.7407,
    longitude: 98.7784,
    province: 'Krabi',
    region: 'Andaman Sea',
    description: 'Famous islands featured in "The Beach" movie with stunning Maya Bay',
    popularTours: ['Maya Bay', 'Snorkeling Tours', 'Bamboo Island', 'Viking Cave'],
    icon: '🏖️'
  },
  {
    id: 'pattaya',
    name: 'Pattaya',
    displayName: 'Pattaya, Chonburi',
    latitude: 12.9236,
    longitude: 100.8825,
    province: 'Chonburi',
    region: 'Gulf of Thailand',
    description: 'Popular beach resort city near Bangkok with vibrant nightlife',
    popularTours: ['Coral Island', 'Floating Market', 'Sanctuary of Truth', 'Walking Street'],
    icon: '🏙️'
  },
  {
    id: 'hua-hin',
    name: 'Hua Hin',
    displayName: 'Hua Hin, Prachuap Khiri Khan',
    latitude: 12.5683,
    longitude: 99.9576,
    province: 'Prachuap Khiri Khan',
    region: 'Gulf of Thailand',
    description: 'Royal seaside resort town with long sandy beaches and golf courses',
    popularTours: ['Cicada Market', 'Hua Hin Beach', 'Sam Roi Yot National Park', 'Railway Station'],
    icon: '🏰'
  },
  {
    id: 'koh-tao',
    name: 'Koh Tao',
    displayName: 'Koh Tao, Surat Thani',
    latitude: 10.0956,
    longitude: 99.8397,
    province: 'Surat Thani',
    region: 'Gulf of Thailand',
    description: 'Diving paradise with excellent underwater visibility and marine life',
    popularTours: ['Scuba Diving', 'Snorkeling', 'John-Suwan Viewpoint', 'Sairee Beach'],
    icon: '🤿'
  },
  {
    id: 'koh-phangan',
    name: 'Koh Phangan',
    displayName: 'Koh Phangan, Surat Thani',
    latitude: 9.7612,
    longitude: 100.0357,
    province: 'Surat Thani',
    region: 'Gulf of Thailand',
    description: 'Famous for Full Moon Parties and pristine jungle beaches',
    popularTours: ['Full Moon Party', 'Half Moon Party', 'Ang Thong Marine Park', 'Jungle Trekking'],
    icon: '🌙'
  },
  {
    id: 'koh-lipe',
    name: 'Koh Lipe',
    displayName: 'Koh Lipe, Satun',
    latitude: 6.4991,
    longitude: 99.3017,
    province: 'Satun',
    region: 'Andaman Sea',
    description: 'Remote paradise island with crystal clear waters and white sand beaches',
    popularTours: ['Island Hopping', 'Snorkeling', 'Sunset Beach', 'Walking Street'],
    icon: '🏖️'
  },
  {
    id: 'koh-samet',
    name: 'Koh Samet',
    displayName: 'Koh Samet, Rayong',
    latitude: 12.5720,
    longitude: 101.4574,
    province: 'Rayong',
    region: 'Gulf of Thailand',
    description: 'Weekend getaway island close to Bangkok with beautiful beaches',
    popularTours: ['Beach Hopping', 'Fire Shows', 'Water Sports', 'Khao Laem Ya National Park'],
    icon: '🔥'
  },
  {
    id: 'koh-chang',
    name: 'Koh Chang',
    displayName: 'Koh Chang, Trat',
    latitude: 12.0565,
    longitude: 102.3354,
    province: 'Trat',
    region: 'Gulf of Thailand',
    description: 'Large island near Cambodia border with waterfalls and elephant camps',
    popularTours: ['Elephant Trekking', 'Waterfall Tours', 'Island Hopping', 'Mangrove Tours'],
    icon: '🐘'
  },
  {
    id: 'rayong',
    name: 'Rayong',
    displayName: 'Rayong, Eastern Thailand',
    latitude: 12.6807,
    longitude: 101.2558,
    province: 'Rayong',
    region: 'Gulf of Thailand',
    description: 'Coastal province with fruit plantations and quiet beaches',
    popularTours: ['Fruit Farms', 'Mae Phim Beach', 'Suan Son Beach', 'Khao Chamao Waterfall'],
    icon: '🍎'
  }
];

export const getLocationById = (id: string): ThailandLocation | undefined => {
  return THAILAND_TOURISM_LOCATIONS.find(location => location.id === id);
};

export const getLocationsByRegion = (region: string): ThailandLocation[] => {
  return THAILAND_TOURISM_LOCATIONS.filter(location => location.region === region);
};

export const getDefaultLocation = (): ThailandLocation => {
  return THAILAND_TOURISM_LOCATIONS[0]; // Koh Samui as default
};

export const FORECAST_PERIODS = [
  { days: 3, label: '3 Days', description: 'Short-term forecast' },
  { days: 7, label: '7 Days', description: 'Weekly forecast' },
  { days: 30, label: '30 Days', description: 'Monthly forecast' }
];

export const REGIONS = [
  'Gulf of Thailand',
  'Andaman Sea'
];