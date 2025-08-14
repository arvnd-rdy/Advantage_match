
import React from 'react';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Mail, MapPin, Phone, Clock, MessageSquare, Sparkles } from 'lucide-react';

const Contact = () => {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // This would be replaced with actual form submission logic
    console.log('Contact form submitted');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      
      <main className="flex-1">
        {/* Hero Section - Clean and Professional */}
        <section className="relative py-20 md:py-28 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-gray-50">
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              {/* Professional Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/10 border border-blue-200 rounded-full text-sm font-medium text-blue-700 mb-8">
                <MessageSquare size={16} className="text-blue-600" />
                <span>Professional Support</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Get in Touch
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-3xl mx-auto">
                We'd love to hear from you. Whether you have questions about our services, need support, or want to discuss a partnership, our team is ready to assist.
              </p>

              {/* Professional indicators */}
              <div className="flex justify-center items-center gap-8 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <span>Expert Support</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Quick Response</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>Professional Service</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content - Professional Layout */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-6">
            <div className="grid lg:grid-cols-3 gap-12 max-w-7xl mx-auto">
              
              {/* Contact Form - Professional Design */}
              <div className="lg:col-span-2">
                <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden">
                  <CardContent className="p-8 md:p-10">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Send Us a Message</h2>
                      <p className="text-gray-600">Fill out the form below and we'll get back to you within 24 hours.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label htmlFor="firstName" className="text-sm font-medium text-gray-700">First Name *</label>
                          <Input 
                            id="firstName" 
                            placeholder="Enter your first name" 
                            className="h-11 border-gray-300 focus:border-blue-600 focus:ring-blue-600/20"
                            required 
                          />
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="lastName" className="text-sm font-medium text-gray-700">Last Name *</label>
                          <Input 
                            id="lastName" 
                            placeholder="Enter your last name" 
                            className="h-11 border-gray-300 focus:border-blue-600 focus:ring-blue-600/20"
                            required 
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address *</label>
                        <Input 
                          id="email" 
                          type="email" 
                          placeholder="your.email@company.com" 
                          className="h-11 border-gray-300 focus:border-blue-600 focus:ring-blue-600/20"
                          required 
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="company" className="text-sm font-medium text-gray-700">Company/Organization</label>
                        <Input 
                          id="company" 
                          placeholder="Your company name" 
                          className="h-11 border-gray-300 focus:border-blue-600 focus:ring-blue-600/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="subject" className="text-sm font-medium text-gray-700">Subject *</label>
                        <Input 
                          id="subject" 
                          placeholder="What can we help you with?" 
                          className="h-11 border-gray-300 focus:border-blue-600 focus:ring-blue-600/20"
                          required 
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="message" className="text-sm font-medium text-gray-700">Message *</label>
                        <Textarea 
                          id="message" 
                          placeholder="Please provide details about your inquiry..." 
                          rows={5} 
                          className="border-gray-300 focus:border-blue-600 focus:ring-blue-600/20 resize-none"
                          required 
                        />
                      </div>
                      <Button 
                        type="submit" 
                        className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
                      >
                        Send Message
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Contact Information - Professional */}
              <div className="lg:col-span-1 space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Contact Information</h2>
                  <p className="text-gray-600 mb-8">Get in touch with our professional team through multiple channels.</p>
                </div>

                <div className="space-y-6">
                  {/* Address */}
                  <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Our Address</h3>
                      <p className="text-gray-600 text-sm">
                        123 Business Avenue<br />
                        San Francisco, CA 94107<br />
                        United States
                      </p>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Phone className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
                      <p className="text-gray-600 text-sm">+1 (555) 123-4567</p>
                      <p className="text-gray-500 text-xs">Mon-Fri, 9:00 AM - 6:00 PM PST</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                      <p className="text-gray-600 text-sm">info@insightadvantage.com</p>
                      <p className="text-gray-500 text-xs">We'll respond within 24 hours</p>
                    </div>
                  </div>

                  {/* Business Hours */}
                  <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Clock className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Business Hours</h3>
                      <p className="text-gray-600 text-sm">
                        Monday - Friday: 9:00 AM - 6:00 PM PST<br />
                        Weekend: By appointment only
                      </p>
                    </div>
                  </div>
                </div>

                {/* Professional CTA */}
                <div className="p-6 bg-blue-600 rounded-lg text-white">
                  <div className="flex items-center gap-3 mb-3">
                    <Sparkles className="h-5 w-5" />
                    <h3 className="font-semibold">Priority Support</h3>
                  </div>
                  <p className="text-blue-100 text-sm mb-4">
                    Need immediate assistance? Our priority support line is available for urgent business inquiries.
                  </p>
                  <Button className="w-full bg-white text-blue-600 hover:bg-gray-50 hover:text-blue-700 font-medium border-0">
                    Contact Priority Support
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Map Section - Clean and Professional */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Visit Our Office</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Located in the heart of San Francisco's business district
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden">
                <div className="relative h-96 w-full">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.3000000000007!2d-122.4194155!3d37.7749295!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80858086a9d0d7d1%3A0x4a6b2e6b2e6b2e6b!2sSan%20Francisco%2C%20CA!5e0!3m2!1sen!2sus!4v1678901234567!5m2!1sen!2sus"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Our Location"
                  ></iframe>
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default Contact;
