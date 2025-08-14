
import React from 'react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Users, Search, MessageSquare, FileText, Star, ArrowRight, Sparkles, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const HowItWorks = () => {
  const consultantSteps = [
    {
      step: 1,
      title: "Create Your Profile",
      description: "Build a comprehensive professional profile showcasing your expertise, certifications, and experience.",
      icon: <Users className="h-8 w-8 text-white" />
    },
    {
      step: 2,
      title: "Browse Opportunities",
      description: "Search and filter consulting opportunities that match your skills and availability.",
      icon: <Search className="h-8 w-8 text-white" />
    },
    {
      step: 3,
      title: "Apply & Connect",
      description: "Submit applications and communicate directly with organizations through our secure platform.",
      icon: <MessageSquare className="h-8 w-8 text-white" />
    },
    {
      step: 4,
      title: "Deliver Excellence",
      description: "Complete projects, get paid securely, and build your reputation through client reviews.",
      icon: <Star className="h-8 w-8 text-white" />
    }
  ];

  const organizationSteps = [
    {
      step: 1,
      title: "Post Your Project",
      description: "Create detailed project descriptions with requirements, budget, and timeline.",
      icon: <FileText className="h-8 w-8 text-white" />
    },
    {
      step: 2,
      title: "Review Applications",
      description: "Browse qualified consultant profiles and review their applications to your projects.",
      icon: <Users className="h-8 w-8 text-white" />
    },
    {
      step: 3,
      title: "Select & Hire",
      description: "Choose the right consultant and manage contracts through our secure platform.",
      icon: <CheckCircle className="h-8 w-8 text-white" />
    },
    {
      step: 4,
      title: "Collaborate & Success",
      description: "Work together to achieve your goals and provide feedback to build the community.",
      icon: <Star className="h-8 w-8 text-white" />
    }
  ];

  const benefits = [
    {
      title: "Verified Professionals",
      description: "All consultants undergo thorough verification and background checks for your peace of mind.",
      icon: <CheckCircle className="h-8 w-8 text-white" />,
      color: "from-teal-500 to-teal-600"
    },
    {
      title: "Secure Platform",
      description: "End-to-end security with encrypted communications and secure payments.",
      icon: <Shield className="h-8 w-8 text-white" />,
      color: "from-blue-500 to-blue-600"
    },
    {
      title: "Quality Assurance",
      description: "Rating and review system ensures high-quality outcomes for all projects.",
      icon: <Star className="h-8 w-8 text-white" />,
      color: "from-blue-600 to-blue-700"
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
            <div className="text-center max-w-4xl mx-auto">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-sm border border-blue-200/50 rounded-full text-sm font-medium text-blue-700 mb-8 shadow-sm">
                <Sparkles size={16} className="text-blue-500" />
                <span>Simple 4-step process</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  How Insight Advantage Works
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-10 leading-relaxed max-w-3xl mx-auto">
            Our platform connects expert consultants with organizations in need of specialized skills. 
            Here's how the process works for both consultants and organizations.
          </p>

              {/* Trust indicators */}
              <div className="flex justify-center items-center gap-8 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Verified Process</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Secure Platform</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                  <span>Easy to Use</span>
                </div>
              </div>
            </div>
        </div>
        </section>

        {/* For Consultants */}
        <section className="py-20 relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-white"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.05),transparent_50%)]"></div>
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  For Consultants
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Start your consulting journey with our simple 4-step process
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              {consultantSteps.map((step, index) => (
                <Card key={step.step} className="group relative bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden">
                  {/* Step connector line */}
                  {index < consultantSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-px bg-gradient-to-r from-blue-300 to-transparent z-10"></div>
                  )}
                  
                  {/* Gradient border effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 -z-10"></div>
                  
                  <CardHeader className="text-center pb-4">
                    <div className="relative mx-auto mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 mx-auto">
                    {step.icon}
                  </div>
                      
                      {/* Step number badge */}
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">
                        {step.step}
                      </div>
                  </div>
                    
                    <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-blue-900 transition-colors duration-300">
                      {step.title}
                    </CardTitle>
                </CardHeader>
                  
                  <CardContent className="text-center px-6 pb-8">
                    <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                      {step.description}
                    </p>
                </CardContent>

                  {/* Bottom accent line */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </Card>
            ))}
          </div>
            
            <div className="text-center">
            <Link to="/register">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 group px-8 py-4">
                  Start as a Consultant
                  <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                </Button>
            </Link>
          </div>
        </div>
        </section>

        {/* For Organizations */}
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
                  For Organizations
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Find and hire expert consultants with our streamlined process
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              {organizationSteps.map((step, index) => (
                <Card key={step.step} className="group relative bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105 overflow-hidden">
                  {/* Step connector line */}
                  {index < organizationSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-px bg-gradient-to-r from-blue-300 to-transparent z-10"></div>
                  )}
                  
                  {/* Gradient border effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 -z-10"></div>
                  
                  <CardHeader className="text-center pb-4">
                    <div className="relative mx-auto mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 mx-auto">
                    {step.icon}
                  </div>
                      
                      {/* Step number badge */}
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">
                        {step.step}
                      </div>
                  </div>
                    
                    <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-blue-900 transition-colors duration-300">
                      {step.title}
                    </CardTitle>
                </CardHeader>
                  
                  <CardContent className="text-center px-6 pb-8">
                    <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                      {step.description}
                    </p>
                </CardContent>

                  {/* Bottom accent line */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-teal-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </Card>
            ))}
          </div>
            
            <div className="text-center">
            <Link to="/register">
                <Button size="lg" className="bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 group px-8 py-4">
                  Start as an Organization
                  <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                </Button>
            </Link>
          </div>
        </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20 relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-white"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(14,165,233,0.05),transparent_50%)]"></div>
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  Why Choose Insight Advantage?
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                We provide the tools, security, and quality you need for successful consulting partnerships
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="group relative p-8 bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105 text-center">
                  {/* Gradient border effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -m-0.5 -z-10"></div>
                  
                  <div className="relative mb-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${benefit.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg mx-auto`}>
                      {benefit.icon}
                    </div>
                    
                    {/* Floating decorative element */}
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-blue-400/60 to-blue-600/60 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 animate-pulse"></div>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-4 text-gray-900 group-hover:text-blue-900 transition-colors duration-300">
                    {benefit.title}
                  </h3>
                  
                  <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                    {benefit.description}
                  </p>

                  {/* Bottom accent line */}
                  <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
              ))}
            </div>

            {/* Bottom decorative elements */}
            <div className="flex justify-center mt-16">
              <div className="flex items-center gap-2">
                <div className="w-12 h-1 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"></div>
                <div className="w-3 h-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full"></div>
                <div className="w-12 h-1 bg-gradient-to-r from-blue-600 to-blue-500 rounded-full"></div>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default HowItWorks;
