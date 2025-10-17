'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Menu, X, User, ChevronRight } from 'lucide-react';

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when clicking outside or on link
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isMenuOpen && !target.closest('.mobile-menu-container')) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('click', handleClickOutside);
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const getDashboardLink = () => {
    if (!session) return '/auth/signin';
    
    switch (session.user.userType) {
      case 'admin':
        return '/admin';
      case 'b2b':
        return '/b2b/dashboard';
      case 'user':
      default:
        return '/user/dashboard';
    }
  };

  const navItems = [
    { name: 'Home', href: '#home', icon: '🏠' },
    { name: 'Tours', href: '#tours', icon: '⛵' },
    { name: 'Gallery', href: '#gallery', icon: '📸' },
    { name: 'About', href: '#about', icon: 'ℹ️' },
    { name: 'Contact', href: '#contact', icon: '📞' },
  ];

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      {/* Main Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 safe-top ${
        isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-lg' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            
            {/* Logo - Mobile Optimized */}
            <Link href="/" className="flex items-center space-x-2 touch-target" onClick={closeMenu}>
              <div className="w-8 h-8 md:w-10 md:h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg md:text-xl">B</span>
              </div>
              <span className={`text-lg md:text-xl font-bold transition-colors ${
                isScrolled ? 'text-gray-900' : 'text-white'
              }`}>
                BoatBooking
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className={`font-medium transition-colors hover:text-primary-600 touch-target ${
                    isScrolled ? 'text-gray-900' : 'text-white'
                  }`}
                >
                  {item.name}
                </a>
              ))}
            </div>

            {/* Desktop Auth Buttons */}
            <div className="hidden lg:flex items-center space-x-4">
              {session ? (
                <div className="flex items-center space-x-4">
                  <span className={`text-sm font-medium ${
                    isScrolled ? 'text-gray-600' : 'text-white/90'
                  }`}>
                    Welcome, {session.user.name}
                  </span>
                  <Link
                    href={getDashboardLink()}
                    className={`flex items-center px-4 py-2 rounded-lg font-medium transition-all duration-200 touch-target ${
                      isScrolled 
                        ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-md' 
                        : 'bg-white text-primary-600 hover:bg-gray-50 shadow-lg'
                    }`}
                  >
                    <User className="h-4 w-4 mr-2" />
                    Dashboard
                  </Link>
                </div>
              ) : (
                <>
                  <Link
                    href="/auth/signin"
                    className={`font-medium transition-colors touch-target ${
                      isScrolled ? 'text-gray-900 hover:text-primary-600' : 'text-white hover:text-primary-200'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signin"
                    className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 touch-target ${
                      isScrolled 
                        ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-md' 
                        : 'bg-white text-primary-600 hover:bg-gray-50 shadow-lg'
                    }`}
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`lg:hidden p-2 touch-target transition-colors ${
                isScrolled ? 'text-gray-900' : 'text-white'
              }`}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeMenu}
          />
          
          {/* Menu Content */}
          <div className="mobile-menu-container absolute inset-x-0 top-0 bg-white shadow-xl safe-area">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <Link href="/" className="flex items-center space-x-2" onClick={closeMenu}>
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">B</span>
                </div>
                <span className="text-xl font-bold text-gray-900">BoatBooking</span>
              </Link>
              <button
                onClick={closeMenu}
                className="p-2 touch-target text-gray-500 hover:text-gray-700"
                aria-label="Close menu"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Navigation Items */}
            <div className="px-4 py-6 space-y-1">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={closeMenu}
                  className="flex items-center justify-between px-4 py-3 text-gray-900 font-medium hover:bg-gray-50 rounded-lg transition-colors touch-target"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.name}</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </a>
              ))}
            </div>

            {/* User Section */}
            <div className="px-4 py-6 border-t border-gray-200 space-y-4">
              {session ? (
                <>
                  <div className="px-4 py-2 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Signed in as</div>
                    <div className="font-medium text-gray-900">{session.user.name}</div>
                    <div className="text-sm text-gray-500">{session.user.email}</div>
                  </div>
                  <Link
                    href={getDashboardLink()}
                    onClick={closeMenu}
                    className="flex items-center justify-center w-full px-4 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors touch-target shadow-md"
                  >
                    <User className="h-5 w-5 mr-2" />
                    Go to Dashboard
                  </Link>
                </>
              ) : (
                <div className="space-y-3">
                  <Link
                    href="/auth/signin"
                    onClick={closeMenu}
                    className="block w-full px-4 py-3 text-center text-gray-900 font-medium hover:bg-gray-50 rounded-lg transition-colors touch-target border border-gray-300"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signin"
                    onClick={closeMenu}
                    className="block w-full px-4 py-3 text-center bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors touch-target shadow-md"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>

            {/* Bottom Safe Area */}
            <div className="safe-bottom" />
          </div>
        </div>
      )}
    </>
  );
}