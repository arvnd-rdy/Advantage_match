
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  title: string;
  subtitle: string;
  primaryCTA?: string;
  secondaryCTA?: string;
  primaryLink?: string;
  secondaryLink?: string;
  imageUrl?: string;
}

const HeroSection = ({
  title,
  subtitle,
  primaryCTA = 'Get Started',
  secondaryCTA = 'Learn More',
  primaryLink = '/register',
  secondaryLink = '/about',
  imageUrl = 'https://images.unsplash.com/photo-1521737852567-6949f3f9f2b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80'
}: HeroSectionProps) => {
  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      {/* Background with modern gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-blue-100"></div>
      
      {/* Geometric background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-blue-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-blue-500/20 to-blue-700/20 rounded-full blur-3xl"></div>
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 w-px h-32 bg-gradient-to-b from-transparent via-blue-200 to-transparent"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-12 md:mb-0 pr-0 md:pr-12">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-sm border border-blue-200/50 rounded-full text-sm font-medium text-blue-700 mb-8 shadow-sm">
              <Sparkles size={16} className="text-blue-500" />
              <span>Trusted by 10,000+ professionals</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                {title}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-600 mb-10 leading-relaxed max-w-lg">
              {subtitle}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to={primaryLink}>
                <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 group">
                  {primaryCTA}
                  <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
              <Link to={secondaryLink}>
                <Button variant="outline" size="lg" className="w-full sm:w-auto border-gray-300 hover:bg-blue-50 hover:border-blue-500 hover:text-blue-600 transition-all duration-200">
                  {secondaryCTA}
                </Button>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex items-center gap-8 mt-12 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Secure & Encrypted</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>24/7 Support</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                <span>No Setup Fee</span>
              </div>
            </div>
          </div>
          
          <div className="md:w-1/2">
            <div className="relative">
              {/* Floating cards/elements */}
              <div className="absolute -top-6 -left-6 w-20 h-20 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 flex items-center justify-center z-20">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg"></div>
              </div>
              
              <div className="absolute -bottom-6 -right-6 w-24 h-16 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 flex items-center justify-center z-20">
                <div className="text-xs font-semibold text-gray-700">
                  <div className="text-blue-600 text-lg">98%</div>
                  <div>Success Rate</div>
                </div>
              </div>

              {/* Main image with modern styling */}
              <div className="relative bg-white/40 backdrop-blur-sm rounded-3xl p-4 shadow-2xl border border-white/20">
                <img 
                  src={imageUrl}
                  alt="Professional consultants collaborating"
                  className="w-full h-auto rounded-2xl shadow-lg relative z-10"
                />
                
                {/* Gradient overlay */}
                <div className="absolute inset-4 bg-gradient-to-t from-black/10 to-transparent rounded-2xl pointer-events-none"></div>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-1/2 -right-4 w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full opacity-60 animate-pulse"></div>
              <div className="absolute top-1/4 -left-2 w-4 h-4 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full opacity-60"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
