import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, MapPin, Phone, Mail, Briefcase, GraduationCap, Award, FileText, Star, DollarSign, Clock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import ConnectionRequestButton from '@/components/ConnectionRequestButton';

// Mock data for consultant profiles
const mockConsultants = [
  {
    id: '1',
    userId: 101,
    name: 'Alice Johnson',
    title: 'Senior Vocational Rehabilitation Consultant',
    location: 'Toronto, Ontario, Canada',
    email: 'alice.johnson@example.com',
    phone: '+1 (555) 123-4567',
    avatarUrl: '',
    bannerUrl: '',
    about: 'Experienced vocational rehabilitation consultant with over 10 years of experience helping individuals with disabilities achieve their career goals. Specializes in transferable skills analysis, return-to-work planning, and expert testimony.',
    skills: ['Vocational Evaluation', 'Transferable Skills Analysis', 'Return to Work Planning', 'Case Management', 'Expert Testimony', 'Disability Management'],
    experience: [
      {
        title: 'Senior Vocational Consultant',
        company: 'Rehab Solutions Inc.',
        years: '2018 - Present',
        description: 'Conducting comprehensive vocational assessments, developing rehabilitation plans, and providing expert testimony in legal proceedings.'
      },
      {
        title: 'Case Manager',
        company: 'Pathways Support Services',
        years: '2015 - 2018',
        description: 'Managed caseloads of 50+ clients, coordinated services, and facilitated client progress toward employment goals.'
      }
    ],
    education: [
      {
        degree: 'Master of Arts in Counselling Psychology',
        university: 'University of Toronto',
        years: '2013 - 2015'
      },
      {
        degree: 'Bachelor of Science in Psychology',
        university: 'York University',
        years: '2009 - 2013'
      }
    ],
    certifications: [
      { name: 'Certified Vocational Rehabilitation Professional (CVRP)', year: '2016' },
      { name: 'Certified Rehabilitation Counselor (CRC)', year: '2015' },
      { name: 'Transferable Skills Analysis Certification', year: '2017' }
    ],
    hourlyRate: '150',
    availability: 'Available for new projects',
    rating: 4.9,
    reviewCount: 24
  },
  {
    id: '2',
    userId: 102,
    name: 'Dr. Sarah Chen',
    title: 'Clinical Psychologist & Vocational Expert',
    location: 'Vancouver, British Columbia, Canada',
    email: 'sarah.chen@example.com',
    phone: '+1 (555) 987-6543',
    avatarUrl: '',
    bannerUrl: '',
    about: 'Licensed clinical psychologist with specialized training in vocational rehabilitation and disability assessment. Provides comprehensive psychological and vocational evaluations for legal and rehabilitation purposes.',
    skills: ['Psychological Assessment', 'Vocational Evaluation', 'Disability Assessment', 'Expert Testimony', 'Trauma-Informed Care', 'Cognitive Assessment'],
    experience: [
      {
        title: 'Clinical Psychologist',
        company: 'Vancouver Psychology Associates',
        years: '2019 - Present',
        description: 'Providing psychological assessments, therapy, and expert testimony in personal injury and disability cases.'
      },
      {
        title: 'Vocational Rehabilitation Specialist',
        company: 'BC Rehabilitation Services',
        years: '2016 - 2019',
        description: 'Conducted vocational assessments and developed return-to-work plans for injured workers.'
      }
    ],
    education: [
      {
        degree: 'Ph.D. in Clinical Psychology',
        university: 'University of British Columbia',
        years: '2012 - 2016'
      },
      {
        degree: 'Master of Arts in Psychology',
        university: 'Simon Fraser University',
        years: '2010 - 2012'
      }
    ],
    certifications: [
      { name: 'Registered Psychologist (BC)', year: '2016' },
      { name: 'Certified Vocational Rehabilitation Professional (CVRP)', year: '2017' },
      { name: 'Trauma-Focused Cognitive Behavioral Therapy', year: '2018' }
    ],
    hourlyRate: '200',
    availability: 'Limited availability - accepting select cases',
    rating: 4.8,
    reviewCount: 18
  }
];

const ConsultantPublicProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  
  // Find consultant data
  const consultant = mockConsultants.find(c => c.id === id);
  
  // Determine if viewing own profile or another consultant's profile
  const isOwnProfile = !id || id === user?.id?.toString();
  const targetUserId = id ? parseInt(id) : (user?.id || 0);

  if (!consultant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto p-6">
          <div className="flex items-center gap-4 mb-6">
            <Link to="/consultant/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Consultant Not Found</h1>
            <p className="text-gray-600">The consultant you are looking for does not exist.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header with back button */}
        <div className="flex items-center gap-4 mb-6">
          <Link to="/consultant/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {/* Banner and Profile Section */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
          <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600 relative">
            {consultant.bannerUrl && (
              <img src={consultant.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
            )}
          </div>
          
          <div className="relative px-6 pb-6">
            <div className="flex items-end gap-6 -mt-16 mb-4">
              <Avatar className="h-32 w-32 border-4 border-white shadow-lg">
                <AvatarImage src={consultant.avatarUrl} alt={consultant.name} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-3xl font-bold">
                  {consultant.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{consultant.name}</h1>
                <p className="text-lg text-gray-600 mb-2">{consultant.title}</p>
                <div className="flex items-center gap-4 text-gray-500">
                  <div className="flex items-center gap-1">
                    <MapPin size={16} />
                    <span>{consultant.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={16} className="text-yellow-400 fill-yellow-400" />
                    <span className="font-semibold">{consultant.rating}</span>
                    <span>({consultant.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>
              
              {/* Connection Button - Only show if viewing another consultant's profile */}
              {!isOwnProfile && (
                <div className="flex items-center gap-3">
                  <ConnectionRequestButton
                    targetUserId={consultant.userId}
                    targetUserName={consultant.name}
                    size="default"
                    variant="default"
                  />
                  <div className="text-sm text-gray-500">
                    • Connect to start messaging
                  </div>
                </div>
              )}
            </div>
            
            {/* Contact Info */}
            <div className="flex items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Mail size={16} />
                <span>{consultant.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={16} />
                <span>{consultant.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign size={16} />
                <span className="font-semibold">${consultant.hourlyRate}/hour</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} />
                <span>{consultant.availability}</span>
              </div>
            </div>
          </div>
        </div>

        {/* About Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 whitespace-pre-line">{consultant.about}</p>
          </CardContent>
        </Card>

        {/* Skills Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Skills & Expertise</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {consultant.skills.map((skill, index) => (
                <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-800">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Experience Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase size={20} />
              Work Experience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {consultant.experience.map((exp, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4">
                  <h3 className="font-semibold text-lg text-gray-900">{exp.title}</h3>
                  <p className="text-blue-600 font-medium">{exp.company}</p>
                  <p className="text-gray-500 text-sm mb-2">{exp.years}</p>
                  <p className="text-gray-700">{exp.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Education Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap size={20} />
              Education
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {consultant.education.map((edu, index) => (
                <div key={index} className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-semibold text-lg text-gray-900">{edu.degree}</h3>
                  <p className="text-green-600 font-medium">{edu.university}</p>
                  <p className="text-gray-500 text-sm">{edu.years}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Certifications Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award size={20} />
              Certifications & Licenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {consultant.certifications.map((cert, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                    <p className="text-gray-500 text-sm">Certified in {cert.year}</p>
                  </div>
                  <Badge variant="outline" className="bg-white">
                    <FileText size={14} className="mr-1" />
                    Verified
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ConsultantPublicProfile; 