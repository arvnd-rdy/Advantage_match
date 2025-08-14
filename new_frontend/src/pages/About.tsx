import React from 'react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Target, Eye, Heart, Shield, Award, Users, Lightbulb } from 'lucide-react';

const About = () => {
  const values = [
    {
      title: "Excellence",
      description: "We maintain the highest standards in everything we do, from platform functionality to consultant quality.",
      icon: <Award className="h-8 w-8 text-white" />,
      color: "from-blue-500 to-blue-600"
    },
    {
      title: "Integrity", 
      description: "We operate with unwavering transparency, honesty, and ethical conduct in all our interactions.",
      icon: <Shield className="h-8 w-8 text-white" />,
      color: "from-teal-500 to-teal-600"
    },
    {
      title: "Innovation",
      description: "We continuously evolve our platform and services, embracing new technologies and approaches.",
      icon: <Lightbulb className="h-8 w-8 text-white" />,
      color: "from-blue-600 to-blue-700"
    },
    {
      title: "Collaboration",
      description: "We believe in the power of partnership, fostering strong relationships between organizations and consultants.",
      icon: <Users className="h-8 w-8 text-white" />,
      color: "from-blue-500 to-teal-600"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      
      <main className="flex-1">
        {/* Hero Section */}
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
                  <span>Founded in 2022 • 10,000+ professionals</span>
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                  <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                    About InsightAdvantage
                  </span>
                </h1>
                
                <h2 className="text-2xl md:text-3xl text-blue-600 font-semibold mb-6">
                  Connecting Vision with Expertise
                </h2>
                
                <p className="text-lg md:text-xl text-gray-600 mb-10 leading-relaxed max-w-lg">
                  We bridge the gap between organizations seeking specialized knowledge and top-tier consultants ready to deliver impactful solutions. Built on trust, innovation, and deep business understanding.
                </p>

                {/* Trust indicators */}
                <div className="flex items-center gap-8 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Verified Experts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Global Network</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                    <span>Proven Results</span>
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
                      <div className="text-blue-600 text-lg">2022</div>
                      <div>Founded</div>
                    </div>
                  </div>

                  {/* Main image with modern styling */}
                  <div className="relative bg-white/40 backdrop-blur-sm rounded-3xl p-4 shadow-2xl border border-white/20">
                    <img 
                      src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                      alt="Professional team collaborating on business strategy"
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

        {/* Mission & Vision */}
        <section className="py-20 relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-white"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.05),transparent_50%)]"></div>
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  Our Mission & Vision
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Driving the future of professional consulting through innovation and excellence
              </p>
            </div>
            
            {/* Mission */}
            <div className="grid md:grid-cols-2 gap-16 items-center mb-20">
              <div className="group relative p-8 bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105">
                {/* Gradient border effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 -z-10"></div>
                
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Target className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-900 transition-colors duration-300">
                    Our Mission
                  </h3>
                </div>
                
                <p className="text-lg text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                  Our mission is to democratize access to expert consultants across industries, making it easier for businesses of all sizes to find the perfect match for their specific needs. We empower organizations to achieve their strategic goals by connecting them with vetted, high-caliber talent.
                </p>

                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
              
              <div className="relative">
                <div className="relative bg-white/40 backdrop-blur-sm rounded-3xl p-4 shadow-lg border border-white/20">
                  <img 
                    src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                    alt="Business professionals discussing mission and strategy"
                    className="w-full h-64 object-cover rounded-2xl shadow-lg"
                  />
                </div>
                
                {/* Floating decorative element */}
                <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full opacity-60 animate-pulse"></div>
              </div>
            </div>

            {/* Vision */}
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div className="relative order-2 md:order-1">
                <div className="relative bg-white/40 backdrop-blur-sm rounded-3xl p-4 shadow-lg border border-white/20">
                  <img 
                    src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                    alt="Future vision of global business collaboration"
                    className="w-full h-64 object-cover rounded-2xl shadow-lg"
                  />
                </div>
                
                {/* Floating decorative element */}
                <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full opacity-60 animate-pulse"></div>
              </div>
              
              <div className="group relative p-8 bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105 order-1 md:order-2">
                {/* Gradient border effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-teal-500/20 via-teal-600/20 to-teal-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 -z-10"></div>
                
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Eye className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-900 transition-colors duration-300">
                    Our Vision
                  </h3>
                </div>
                
                <p className="text-lg text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                  We envision a future where every organization, regardless of its size or industry, can effortlessly tap into a global network of specialized expertise, fostering innovation and sustainable growth. We aim to be the leading platform for professional consulting partnerships.
                </p>

                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-teal-200 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Story */}
        <section className="py-20 relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-blue-50/30 to-blue-100/30"></div>
          
          {/* Decorative elements */}
          <div className="absolute top-20 right-10 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-blue-600/10 rounded-full blur-2xl"></div>
          <div className="absolute bottom-20 left-10 w-40 h-40 bg-gradient-to-tr from-blue-500/10 to-blue-700/10 rounded-full blur-2xl"></div>
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  Our Story
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Born from the vision to revolutionize professional consulting
              </p>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-12">
              <div className="md:w-1/2">
                <div className="relative bg-white/60 backdrop-blur-sm rounded-3xl p-4 shadow-lg border border-white/20">
                  <img 
                    src="https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                    alt="Founders working on the vision for InsightAdvantage"
                    className="w-full h-72 object-cover rounded-2xl shadow-lg"
                  />
                  
                  {/* Floating info card */}
                  <div className="absolute -bottom-4 -right-4 bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20">
                    <div className="text-center">
                      <div className="text-blue-600 text-2xl font-bold">2022</div>
                      <div className="text-gray-600 text-sm">Year Founded</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="md:w-1/2 space-y-6">
                <div className="group relative p-6 bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500">
                  {/* Gradient border effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 -z-10"></div>
                  
                  <p className="text-lg text-gray-700 leading-relaxed group-hover:text-gray-800 transition-colors duration-300">
                  Founded in 2022, InsightAdvantage grew out of a simple observation: finding the right consultant is often a challenging, time-consuming, and opaque process. Traditional methods were inefficient, and many businesses struggled to connect with the specialized talent they desperately needed.
                </p>
                </div>
                
                <div className="group relative p-6 bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500">
                  {/* Gradient border effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-teal-500/20 via-teal-600/20 to-teal-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 -z-10"></div>
                  
                  <p className="text-lg text-gray-700 leading-relaxed group-hover:text-gray-800 transition-colors duration-300">
                  Our founders, experienced professionals from both the consulting and business sectors, recognized this gap. They envisioned a streamlined, transparent, and highly efficient platform that could revolutionize how businesses access specialized talent. By meticulously vetting consultants and employing advanced matching algorithms, we've created a system that ensures optimal partnerships based on expertise, availability, and cultural fit.
                </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-20 relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900"></div>
          
          {/* Animated gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-blue-500/20 to-blue-600/20 animate-pulse"></div>
          
          {/* Geometric background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-10 left-10 w-64 h-64 bg-gradient-to-br from-blue-400/10 to-blue-600/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-80 h-80 bg-gradient-to-tr from-blue-500/10 to-blue-700/10 rounded-full blur-3xl"></div>
          </div>
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-sm font-medium text-white/90 mb-8">
                <Heart className="w-4 h-4 text-blue-300" />
                <span>What drives us forward</span>
              </div>

              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                Our Values
              </h2>
              
              <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
                The principles that guide everything we do
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <div key={index} className="group relative p-8 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105 text-center">
                  {/* Gradient border effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 -z-10"></div>
                  
                  <div className="relative mb-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${value.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg mx-auto`}>
                      {value.icon}
                    </div>
                    
                    {/* Floating decorative element */}
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-blue-400/60 to-blue-600/60 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 animate-pulse"></div>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-4 text-white group-hover:text-blue-200 transition-colors duration-300">
                    {value.title}
                  </h3>
                  
                  <p className="text-blue-100 leading-relaxed group-hover:text-white transition-colors duration-300">
                    {value.description}
                  </p>

                  {/* Bottom accent line */}
                  <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
              ))}
            </div>
              </div>
        </section>

        {/* Call to Action */}
        <section className="py-20 relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-white"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(14,165,233,0.05),transparent_50%)]"></div>
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-sm border border-blue-200/50 rounded-full text-sm font-medium text-blue-700 mb-8 shadow-sm">
                <Sparkles className="w-4 h-4 text-blue-500" />
                <span>Ready to get started?</span>
              </div>

              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  Ready to Transform Your Business?
                </span>
              </h2>
              
              <p className="text-xl text-gray-600 mb-12 leading-relaxed max-w-3xl mx-auto">
                Connect with top-tier consultants or find your next impactful project today.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <Link to="/register?role=organization">
                  <Button size="lg" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 group px-8 py-4">
                    Find a Consultant
                    <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                  </Button>
                </Link>
                
                <Link to="/register?role=consultant">
                  <Button variant="outline" size="lg" className="border-gray-300 hover:bg-blue-50 hover:border-blue-500 hover:text-blue-600 transition-all duration-200 px-8 py-4">
                    Become a Consultant
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default About;