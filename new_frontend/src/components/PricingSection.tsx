
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Check, Sparkles, Zap } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';

interface PricingTier {
  name: string;
  role: 'consultant' | 'organization';
  price: string;
  description: string;
  features: string[];
  isPopular?: boolean;
}

interface PricingSectionProps {
  tiers: PricingTier[];
}

const PricingSection = ({ tiers }: PricingSectionProps) => {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-white"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(59,130,246,0.05),transparent_50%)] bg-[radial-gradient(circle_at_80%_70%,rgba(14,165,233,0.05),transparent_50%)]"></div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
              Simple, Transparent Pricing
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Choose the plan that's right for you or your organization.
          </p>
          
          {/* Value proposition */}
          <div className="flex justify-center items-center gap-2 mt-6">
            <Sparkles className="w-5 h-5 text-blue-500" />
            <span className="text-gray-600">No hidden fees • Cancel anytime • 30-day money back</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {tiers.map((tier, index) => (
            <Card 
              key={index} 
              className={`group relative transition-all duration-500 hover:scale-105 ${
                tier.isPopular 
                  ? 'border-0 shadow-2xl bg-gradient-to-br from-blue-50 to-blue-100 ring-2 ring-blue-500/20' 
                  : 'border border-gray-200/50 shadow-lg hover:shadow-xl bg-white/60 backdrop-blur-sm'
              }`}
            >
              {tier.isPopular && (
                <>
                  {/* Popular badge */}
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-bold px-6 py-2 rounded-full shadow-lg flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Most Popular
                    </div>
                  </div>
                  
                  {/* Gradient border effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-500 rounded-2xl opacity-20 -m-0.5"></div>
                </>
              )}
              
              <CardHeader className="pt-12 pb-8">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-4 text-gray-900">{tier.name}</h3>
                  
                  <div className="mb-6">
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                        {tier.price}
                      </span>
                      <span className="text-gray-500 text-lg">/month</span>
                    </div>
                    
                    {tier.isPopular && (
                      <div className="mt-2 text-sm text-blue-600 font-medium">
                        Save 20% annually
                      </div>
                    )}
                  </div>
                  
                  <p className="text-gray-600 leading-relaxed">
                    {tier.description}
                  </p>
                </div>
              </CardHeader>
              
              <CardContent className="px-8">
                <ul className="space-y-4 mb-8">
                  {tier.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                        tier.isPopular 
                          ? 'bg-gradient-to-br from-blue-500 to-blue-600' 
                          : 'bg-gradient-to-br from-teal-500 to-teal-600'
                      }`}>
                        <Check size={14} className="text-white" />
                      </div>
                      <span className="text-gray-700 leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              
              <CardFooter className="px-8 pb-8">
                <Link 
                  to={`/register?role=${tier.role}&plan=${tier.name.toLowerCase()}`} 
                  className="w-full"
                >
                  <Button 
                    className={`w-full transition-all duration-300 ${
                      tier.isPopular
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                        : 'border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 bg-white text-gray-900 hover:text-blue-700'
                    }`}
                    variant={tier.isPopular ? 'default' : 'outline'}
                  >
                    Get Started
                    {tier.isPopular && <Sparkles className="w-4 h-4 ml-2" />}
                  </Button>
                </Link>
              </CardFooter>
              
              {/* Hover effect overlay */}
              {!tier.isPopular && (
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-blue-600/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none"></div>
              )}
            </Card>
          ))}
        </div>

        {/* Bottom trust indicators */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center gap-6 px-8 py-4 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-sm">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>SSL Secured</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>GDPR Compliant</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
              <span>24/7 Support</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
