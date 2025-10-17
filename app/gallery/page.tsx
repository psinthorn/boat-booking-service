'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Navigation from '@/components/landing/Navigation';
import Footer from '@/components/landing/Footer';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause,
  Volume2,
  VolumeX,
  Download,
  Share2,
  Heart,
  Filter,
  Grid3X3,
  Camera,
  Video,
  Clock
} from 'lucide-react';

interface MediaItem {
  id: string;
  type: 'image' | 'video';
  title: string;
  description: string;
  url: string;
  thumbnail: string;
  category: string;
  tags: string[];
  tour_name?: string;
  date_taken: string;
  photographer?: string;
  location: string;
  duration?: number; // for videos in seconds
  likes: number;
  is_featured: boolean;
}

const sampleGallery: MediaItem[] = [
  {
    id: '1',
    type: 'image',
    title: 'Golden Sunset Over Paradise',
    description: 'A breathtaking sunset captured during our Sunset Island Adventure tour, showcasing the pristine waters and dramatic skies.',
    url: '/images/gallery/sunset-paradise.jpg',
    thumbnail: '/images/gallery/thumbs/sunset-paradise.jpg',
    category: 'Sunsets',
    tags: ['sunset', 'island', 'golden hour', 'paradise'],
    tour_name: 'Sunset Island Adventure',
    date_taken: '2025-10-15',
    photographer: 'Captain Mike Rodriguez',
    location: 'Paradise Bay',
    likes: 342,
    is_featured: true
  },
  {
    id: '2',
    type: 'video',
    title: 'Dolphin Pod Encounter',
    description: 'An incredible encounter with a family of dolphins during our wildlife watching tour. Watch as they playfully swim alongside our boat.',
    url: '/videos/gallery/dolphin-encounter.mp4',
    thumbnail: '/images/gallery/thumbs/dolphin-encounter.jpg',
    category: 'Wildlife',
    tags: ['dolphins', 'wildlife', 'marine life', 'encounter'],
    tour_name: 'Dolphin Watching Safari',
    date_taken: '2025-10-12',
    photographer: 'Sarah Chen',
    location: 'Dolphin Bay',
    duration: 45,
    likes: 567,
    is_featured: true
  },
  {
    id: '3',
    type: 'image',
    title: 'Vibrant Coral Gardens',
    description: 'Underwater photography showcasing the colorful coral formations and tropical fish in our protected reef areas.',
    url: '/images/gallery/coral-gardens.jpg',
    thumbnail: '/images/gallery/thumbs/coral-gardens.jpg',
    category: 'Underwater',
    tags: ['coral', 'reef', 'underwater', 'marine life'],
    tour_name: 'Coral Reef Discovery',
    date_taken: '2025-10-14',
    photographer: 'Alex Thompson',
    location: 'Rainbow Reef',
    likes: 234,
    is_featured: false
  },
  {
    id: '4',
    type: 'image',
    title: 'Private Yacht Luxury',
    description: 'The elegant interior of our luxury yacht, perfect for intimate celebrations and exclusive experiences.',
    url: '/images/gallery/yacht-luxury.jpg',
    thumbnail: '/images/gallery/thumbs/yacht-luxury.jpg',
    category: 'Yachts',
    tags: ['luxury', 'yacht', 'private', 'interior'],
    tour_name: 'Private Luxury Charter',
    date_taken: '2025-10-13',
    photographer: 'Marina Studios',
    location: 'VIP Marina',
    likes: 189,
    is_featured: true
  },
  {
    id: '5',
    type: 'video',
    title: 'Island Hopping Adventure',
    description: 'A time-lapse journey through our 4-island adventure, showing the diverse landscapes and activities available.',
    url: '/videos/gallery/island-hopping.mp4',
    thumbnail: '/images/gallery/thumbs/island-hopping.jpg',
    category: 'Islands',
    tags: ['island hopping', 'adventure', 'timelapse', 'beaches'],
    tour_name: 'Adventure Island Hopping',
    date_taken: '2025-10-11',
    photographer: 'Adventure Media',
    location: 'Four Islands Chain',
    duration: 120,
    likes: 423,
    is_featured: true
  },
  {
    id: '6',
    type: 'image',
    title: 'Deep Sea Fishing Success',
    description: 'A proud angler with their impressive catch of the day during our deep sea fishing expedition.',
    url: '/images/gallery/fishing-success.jpg',
    thumbnail: '/images/gallery/thumbs/fishing-success.jpg',
    category: 'Fishing',
    tags: ['fishing', 'catch', 'deep sea', 'success'],
    tour_name: 'Deep Sea Fishing Expedition',
    date_taken: '2025-10-10',
    photographer: 'Captain John Davis',
    location: 'Deep Blue Waters',
    likes: 156,
    is_featured: false
  },
  {
    id: '7',
    type: 'image',
    title: 'Secluded Beach Paradise',
    description: 'One of the hidden gems we visit during our tours - a pristine, untouched beach with crystal clear waters.',
    url: '/images/gallery/secluded-beach.jpg',
    thumbnail: '/images/gallery/thumbs/secluded-beach.jpg',
    category: 'Beaches',
    tags: ['beach', 'secluded', 'paradise', 'crystal clear'],
    tour_name: 'Sunset Island Adventure',
    date_taken: '2025-10-09',
    photographer: 'Emma Wilson',
    location: 'Hidden Cove',
    likes: 298,
    is_featured: false
  },
  {
    id: '8',
    type: 'video',
    title: 'Snorkeling in Paradise',
    description: 'Underwater footage of snorkelers exploring vibrant coral reefs and swimming with colorful tropical fish.',
    url: '/videos/gallery/snorkeling-paradise.mp4',
    thumbnail: '/images/gallery/thumbs/snorkeling-paradise.jpg',
    category: 'Underwater',
    tags: ['snorkeling', 'underwater', 'fish', 'coral'],
    tour_name: 'Coral Reef Discovery',
    date_taken: '2025-10-08',
    photographer: 'Underwater Pro',
    location: 'Coral Paradise',
    duration: 90,
    likes: 387,
    is_featured: true
  },
  {
    id: '9',
    type: 'image',
    title: 'Yacht at Golden Hour',
    description: 'Our luxury yacht silhouetted against a spectacular sunset, creating a perfect moment of serenity.',
    url: '/images/gallery/yacht-golden-hour.jpg',
    thumbnail: '/images/gallery/thumbs/yacht-golden-hour.jpg',
    category: 'Sunsets',
    tags: ['yacht', 'sunset', 'golden hour', 'silhouette'],
    tour_name: 'Private Luxury Charter',
    date_taken: '2025-10-07',
    photographer: 'Golden Light Studio',
    location: 'Sunset Bay',
    likes: 445,
    is_featured: true
  },
  {
    id: '10',
    type: 'image',
    title: 'Tropical Fish Paradise',
    description: 'A school of vibrant tropical fish swimming through the coral gardens, captured during our snorkeling tours.',
    url: '/images/gallery/tropical-fish.jpg',
    thumbnail: '/images/gallery/thumbs/tropical-fish.jpg',
    category: 'Underwater',
    tags: ['tropical fish', 'underwater', 'school', 'colorful'],
    tour_name: 'Coral Reef Discovery',
    date_taken: '2025-10-06',
    photographer: 'Marine Life Pro',
    location: 'Fish Paradise Reef',
    likes: 312,
    is_featured: false
  },
  {
    id: '11',
    type: 'image',
    title: 'Island Landscape Vista',
    description: 'Panoramic view from one of our hiking destinations, showing the breathtaking island landscape and azure waters.',
    url: '/images/gallery/island-vista.jpg',
    thumbnail: '/images/gallery/thumbs/island-vista.jpg',
    category: 'Islands',
    tags: ['panorama', 'landscape', 'hiking', 'vista'],
    tour_name: 'Adventure Island Hopping',
    date_taken: '2025-10-05',
    photographer: 'Vista Photography',
    location: 'Eagle Point',
    likes: 276,
    is_featured: false
  },
  {
    id: '12',
    type: 'video',
    title: 'Sunset Cruise Highlights',
    description: 'A compilation of magical moments from our sunset cruises, featuring stunning scenery and happy guests.',
    url: '/videos/gallery/sunset-cruise.mp4',
    thumbnail: '/images/gallery/thumbs/sunset-cruise.jpg',
    category: 'Sunsets',
    tags: ['sunset', 'cruise', 'highlights', 'guests'],
    tour_name: 'Sunset Island Adventure',
    date_taken: '2025-10-04',
    photographer: 'Cruise Media',
    location: 'Various Locations',
    duration: 180,
    likes: 534,
    is_featured: true
  }
];

const categories = [
  { name: 'All', icon: Grid3X3, count: 12 },
  { name: 'Sunsets', icon: Camera, count: 3 },
  { name: 'Wildlife', icon: Heart, count: 1 },
  { name: 'Underwater', icon: Camera, count: 3 },
  { name: 'Yachts', icon: Camera, count: 2 },
  { name: 'Islands', icon: Camera, count: 2 },
  { name: 'Fishing', icon: Camera, count: 1 },
  { name: 'Beaches', icon: Camera, count: 1 }
];

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('grid');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [videoStates, setVideoStates] = useState<{[key: string]: {playing: boolean, muted: boolean}}>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('featured');

  const filteredMedia = sampleGallery.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesType = selectedType === 'all' || item.type === selectedType;
    return matchesCategory && matchesType;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'likes': return b.likes - a.likes;
      case 'date': return new Date(b.date_taken).getTime() - new Date(a.date_taken).getTime();
      case 'title': return a.title.localeCompare(b.title);
      default: return b.is_featured ? 1 : -1;
    }
  });

  const toggleFavorite = (itemId: string) => {
    setFavorites(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const toggleVideoState = (itemId: string, action: 'play' | 'mute') => {
    setVideoStates(prev => ({
      ...prev,
      [itemId]: {
        playing: action === 'play' ? !prev[itemId]?.playing : prev[itemId]?.playing || false,
        muted: action === 'mute' ? !prev[itemId]?.muted : prev[itemId]?.muted || false
      }
    }));
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      
      if (e.key === 'ArrowLeft') {
        setLightboxIndex(prev => 
          prev === null ? null : prev > 0 ? prev - 1 : filteredMedia.length - 1
        );
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex(prev => 
          prev === null ? null : prev < filteredMedia.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'Escape') {
        setLightboxIndex(null);
      }
    };

    if (lightboxIndex !== null) {
      document.addEventListener('keydown', handleKeyPress);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyPress);
      document.body.style.overflow = 'unset';
    };
  }, [lightboxIndex, filteredMedia.length]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-purple-700 pt-20 pb-16">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Gallery
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-8">
            Explore breathtaking moments captured during our tours
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => setSelectedType('image')}
              className="flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              <Camera className="h-5 w-5" />
              Photos
            </button>
            <button 
              onClick={() => setSelectedType('video')}
              className="flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              <Video className="h-5 w-5" />
              Videos
            </button>
          </div>
        </div>
      </section>

      {/* Filters and Controls */}
      <section className="py-8 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.name}
                    onClick={() => setSelectedCategory(category.name)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      selectedCategory === category.name
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-blue-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{category.name}</span>
                    <span className="text-sm opacity-75">({category.count})</span>
                  </button>
                );
              })}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4">
              {/* Type Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Media</option>
                  <option value="image">Photos Only</option>
                  <option value="video">Videos Only</option>
                </select>
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="featured">Featured First</option>
                <option value="likes">Most Liked</option>
                <option value="date">Newest First</option>
                <option value="title">A to Z</option>
              </select>

              {/* View Mode */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${
                    viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-500'
                  }`}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMedia.map((item, index) => (
              <div 
                key={item.id} 
                className="relative group cursor-pointer bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all"
                onClick={() => setLightboxIndex(index)}
              >
                {/* Media Container */}
                <div className="relative aspect-square bg-gray-200">
                  {/* Featured Badge */}
                  {item.is_featured && (
                    <div className="absolute top-3 left-3 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-semibold z-10">
                      Featured
                    </div>
                  )}

                  {/* Favorite Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(item.id);
                    }}
                    className="absolute top-3 right-3 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors z-10"
                  >
                    <Heart 
                      className={`h-4 w-4 ${
                        favorites.includes(item.id) ? 'text-red-500 fill-current' : 'text-white'
                      }`} 
                    />
                  </button>

                  {/* Video Controls */}
                  {item.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="p-4 bg-black/60 rounded-full">
                        <Play className="h-8 w-8 text-white" />
                      </div>
                      {item.duration && (
                        <div className="absolute bottom-3 right-3 bg-black/70 text-white px-2 py-1 rounded text-xs">
                          {formatDuration(item.duration)}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Placeholder Image */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center">
                    <span className="text-white font-medium text-center px-4">
                      {item.title}
                    </span>
                  </div>

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all"></div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{item.title}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(item.date_taken)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      <span>{item.likes}</span>
                    </div>
                  </div>

                  {/* Tour Badge */}
                  {item.tour_name && (
                    <div className="mt-2">
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        {item.tour_name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredMedia.length === 0 && (
            <div className="text-center py-12">
              <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No media found</h3>
              <p className="text-gray-500 mb-4">Try adjusting your filters</p>
              <button 
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedType('all');
                }}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center">
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 p-2 text-white hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Navigation */}
          <button
            onClick={() => setLightboxIndex(prev => 
              prev === null ? null : prev > 0 ? prev - 1 : filteredMedia.length - 1
            )}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-white hover:bg-white/20 rounded-full transition-colors"
          >
            <ChevronLeft className="h-8 w-8" />
          </button>

          <button
            onClick={() => setLightboxIndex(prev => 
              prev === null ? null : prev < filteredMedia.length - 1 ? prev + 1 : 0
            )}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white hover:bg-white/20 rounded-full transition-colors"
          >
            <ChevronRight className="h-8 w-8" />
          </button>

          {/* Media Content */}
          <div className="max-w-4xl max-h-[80vh] mx-4">
            {filteredMedia[lightboxIndex] && (
              <div className="bg-white rounded-lg overflow-hidden">
                {/* Media */}
                <div className="relative">
                  {filteredMedia[lightboxIndex].type === 'video' ? (
                    <div className="aspect-video bg-black flex items-center justify-center">
                      <Play className="h-16 w-16 text-white" />
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center">
                      <span className="text-white text-xl font-medium">
                        {filteredMedia[lightboxIndex].title}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        {filteredMedia[lightboxIndex].title}
                      </h2>
                      <p className="text-gray-600">
                        {filteredMedia[lightboxIndex].description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(filteredMedia[lightboxIndex].id);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <Heart className={`h-5 w-5 ${
                          favorites.includes(filteredMedia[lightboxIndex].id) 
                            ? 'text-red-500 fill-current' 
                            : 'text-gray-400'
                        }`} />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <Share2 className="h-5 w-5 text-gray-400" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <Download className="h-5 w-5 text-gray-400" />
                      </button>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>
                      <div className="font-medium">Date</div>
                      <div>{formatDate(filteredMedia[lightboxIndex].date_taken)}</div>
                    </div>
                    <div>
                      <div className="font-medium">Location</div>
                      <div>{filteredMedia[lightboxIndex].location}</div>
                    </div>
                    <div>
                      <div className="font-medium">Photographer</div>
                      <div>{filteredMedia[lightboxIndex].photographer || 'Unknown'}</div>
                    </div>
                    <div>
                      <div className="font-medium">Likes</div>
                      <div>{filteredMedia[lightboxIndex].likes}</div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      {filteredMedia[lightboxIndex].tags.map((tag, tagIndex) => (
                        <span 
                          key={tagIndex}
                          className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Tour Link */}
                  {filteredMedia[lightboxIndex].tour_name && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-600 mb-2">
                        From the tour: <strong>{filteredMedia[lightboxIndex].tour_name}</strong>
                      </p>
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        Book this tour →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-700">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Create Your Own Memories?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join us on an unforgettable adventure and capture moments that will last a lifetime
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
              Book Your Tour
            </button>
            <button className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
              View All Tours
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}