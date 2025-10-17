'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

export default function Gallery() {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [filter, setFilter] = useState('all');
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const images = [
    {
      id: 1,
      src: 'https://picsum.photos/800/600?random=1',
      alt: 'Beautiful sunset cruise with golden sky reflection',
      category: 'sunset',
      title: 'Golden Hour Magic'
    },
    {
      id: 2,
      src: 'https://picsum.photos/800/600?random=2',
      alt: 'Whale spotted during whale watching tour',
      category: 'wildlife',
      title: 'Majestic Whale Encounter'
    },
    {
      id: 3,
      src: 'https://picsum.photos/800/600?random=3',
      alt: 'Successful fishing charter with big catch',
      category: 'fishing',
      title: 'Trophy Catch'
    },
    {
      id: 4,
      src: 'https://picsum.photos/800/600?random=4',
      alt: 'Stunning coastal scenery during tour',
      category: 'scenic',
      title: 'Pristine Coastline'
    },
    {
      id: 5,
      src: 'https://picsum.photos/800/600?random=5',
      alt: 'Pod of dolphins swimming alongside boat',
      category: 'wildlife',
      title: 'Playful Dolphins'
    },
    {
      id: 6,
      src: 'https://picsum.photos/800/600?random=6',
      alt: 'Crystal clear waters during island hopping',
      category: 'scenic',
      title: 'Island Paradise'
    },
    {
      id: 7,
      src: 'https://picsum.photos/800/600?random=7',
      alt: 'Luxury yacht interior with premium amenities',
      category: 'boats',
      title: 'Luxury Experience'
    },
    {
      id: 8,
      src: 'https://picsum.photos/800/600?random=8',
      alt: 'Happy group celebrating on boat deck',
      category: 'events',
      title: 'Unforgettable Moments'
    },
    {
      id: 9,
      src: 'https://picsum.photos/800/600?random=9',
      alt: 'Serene morning cruise through misty waters',
      category: 'scenic',
      title: 'Tranquil Morning'
    }
  ];

  const categories = [
    { id: 'all', label: 'All Photos' },
    { id: 'wildlife', label: 'Wildlife' },
    { id: 'scenic', label: 'Scenery' },
    { id: 'sunset', label: 'Sunsets' },
    { id: 'fishing', label: 'Fishing' },
    { id: 'boats', label: 'Our Fleet' },
    { id: 'events', label: 'Events' }
  ];

  const filteredImages = filter === 'all' 
    ? images 
    : images.filter(img => img.category === filter);

  // Handle keyboard navigation in lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImage === null) return;
      
      if (e.key === 'Escape') {
        setSelectedImage(null);
      } else if (e.key === 'ArrowLeft') {
        navigateImage(-1);
      } else if (e.key === 'ArrowRight') {
        navigateImage(1);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage]);

  // Prevent body scroll when lightbox is open
  useEffect(() => {
    if (selectedImage !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedImage]);

  const navigateImage = (direction: number) => {
    if (selectedImage === null) return;
    
    const currentIndex = filteredImages.findIndex(img => img.id === selectedImage);
    const newIndex = (currentIndex + direction + filteredImages.length) % filteredImages.length;
    setSelectedImage(filteredImages[newIndex].id);
  };

  // Touch handling for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      navigateImage(1);
    } else if (isRightSwipe) {
      navigateImage(-1);
    }
  };

  return (
    <section className="py-16 sm:py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Captured Moments
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Discover the beauty and excitement of our boat tours through the eyes of our guests.
            Every photo tells a story of adventure and wonder.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-12">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setFilter(category.id)}
              className={`px-4 sm:px-6 py-2 sm:py-3 rounded-full text-sm sm:text-base font-semibold transition-all duration-300 ${
                filter === category.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredImages.map((image, index) => (
            <div
              key={image.id}
              className="group relative aspect-square overflow-hidden rounded-2xl cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl"
              onClick={() => setSelectedImage(image.id)}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-end">
                <div className="p-4 sm:p-6 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg sm:text-xl font-bold mb-1">{image.title}</h3>
                  <p className="text-sm opacity-90 capitalize">{image.category}</p>
                </div>
              </div>

              {/* Zoom Icon */}
              <div className="absolute top-4 right-4 bg-white bg-opacity-80 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <svg className="w-4 h-4 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox */}
        {selectedImage && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Close Button */}
            <button
              className="absolute top-4 right-4 z-10 bg-white bg-opacity-20 text-white p-2 rounded-full hover:bg-opacity-30 transition-all duration-200"
              onClick={() => setSelectedImage(null)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Previous Button */}
            <button
              className="absolute left-4 z-10 bg-white bg-opacity-20 text-white p-3 rounded-full hover:bg-opacity-30 transition-all duration-200"
              onClick={(e) => {
                e.stopPropagation();
                navigateImage(-1);
              }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Next Button */}
            <button
              className="absolute right-4 z-10 bg-white bg-opacity-20 text-white p-3 rounded-full hover:bg-opacity-30 transition-all duration-200"
              onClick={(e) => {
                e.stopPropagation();
                navigateImage(1);
              }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Image */}
            <div className="relative max-w-4xl max-h-full" onClick={(e) => e.stopPropagation()}>
              {(() => {
                const image = filteredImages.find(img => img.id === selectedImage);
                return image ? (
                  <div className="relative">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      width={800}
                      height={600}
                      className="max-w-full max-h-[80vh] object-contain rounded-lg"
                    />
                    
                    {/* Image Info */}
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white p-4 rounded-b-lg">
                      <h3 className="text-xl font-bold mb-1">{image.title}</h3>
                      <p className="text-sm opacity-90 capitalize">{image.category}</p>
                    </div>
                  </div>
                ) : null;
              })()}
            </div>

            {/* Image Counter */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-20 text-white px-4 py-2 rounded-full text-sm">
              {filteredImages.findIndex(img => img.id === selectedImage) + 1} of {filteredImages.length}
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center mt-16">
          <p className="text-lg text-gray-600 mb-6">
            Ready to create your own unforgettable memories?
          </p>
          <button className="bg-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
            Book Your Adventure
          </button>
        </div>
      </div>
    </section>
  );
}