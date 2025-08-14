
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Quote, Star } from 'lucide-react';

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
  avatarUrl?: string;
}

interface TestimonialSectionProps {
  testimonials: Testimonial[];
}

const TestimonialSection = ({ testimonials }: TestimonialSectionProps) => {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Modern gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-blue-50/30 to-blue-100/30"></div>
      
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-blue-600/10 rounded-full blur-2xl"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-tr from-blue-500/10 to-blue-700/10 rounded-full blur-2xl"></div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
              What Our Users Say
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Real stories from consultants and organizations using our platform.
          </p>
          
          {/* Star rating display */}
          <div className="flex justify-center items-center gap-2 mt-6">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <span className="text-gray-600 ml-2">4.9/5 from 2,000+ reviews</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="group relative border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 bg-white/80 backdrop-blur-sm overflow-hidden">
              {/* Gradient border effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 rounded-2xl"></div>
              
              <CardContent className="pt-8 pb-8 px-8 relative">
                {/* Quote icon with modern styling */}
                <div className="mb-6 relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Quote className="h-6 w-6 text-white" />
                  </div>
                  
                  {/* Floating decorative dot */}
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full opacity-60 group-hover:animate-pulse"></div>
                </div>
                
                <p className="text-gray-700 mb-8 leading-relaxed text-lg italic group-hover:text-gray-800 transition-colors duration-300">
                  "{testimonial.quote}"
                </p>
                
                <div className="flex items-center">
                  <div className="relative mr-2">
                    <Avatar className="h-14 w-14 ring-2 ring-white shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <AvatarImage src={testimonial.avatarUrl} alt={testimonial.author} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold">
                        {testimonial.author.split(' ').map(name => name[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    {/* Online indicator */}
                    <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  
                  <div className="ml-4">
                    <p className="font-bold text-gray-900 text-lg group-hover:text-blue-900 transition-colors duration-300">
                      {testimonial.author}
                    </p>
                    <p className="text-sm text-gray-600 font-medium">
                      {testimonial.role}
                    </p>
                    <p className="text-sm text-blue-600 font-semibold">
                      {testimonial.company}
                    </p>
                  </div>
                </div>

                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom CTA section */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/60 backdrop-blur-sm border border-blue-200/50 rounded-full text-sm font-medium text-blue-700 shadow-sm">
            <div className="flex -space-x-2">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full border-2 border-white"></div>
              <div className="w-6 h-6 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full border-2 border-white"></div>
              <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full border-2 border-white"></div>
            </div>
            <span>Join 10,000+ satisfied users</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialSection;
