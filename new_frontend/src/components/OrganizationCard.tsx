import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MapPin, Building2, Users, Star, MessageSquare, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import ConnectionRequestButton from './ConnectionRequestButton';

interface OrganizationCardProps {
  id: string;
  name: string;
  description: string;
  avatarUrl?: string;
  location: string;
  companySize: string;
  serviceAreas: string[];
  website?: string;
  memberSince: string;
  projectsCompleted: number;
  averageRating: number;
  totalReviews: number;
  onSave?: (id: string) => void;
  isSaved?: boolean;
  showConnectionButton?: boolean;
  userId?: number;
  onConnectionChange?: (status: string) => void;
}

const OrganizationCard = ({
  id,
  name,
  description,
  avatarUrl,
  location,
  companySize,
  serviceAreas,
  website,
  memberSince,
  projectsCompleted,
  averageRating,
  totalReviews,
  onSave,
  isSaved,
  showConnectionButton = false,
  userId,
  onConnectionChange
}: OrganizationCardProps) => {
  const truncatedDescription = description.length > 100
    ? `${description.substring(0, 100)}...`
    : description;

  return (
    <Card className="border-gray-200/80 hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden flex flex-col bg-white">
      <CardHeader className="p-5">
        <Link to={`/organization/profile/public/${id}`} className="flex items-center gap-4 group">
          <Avatar className="h-16 w-16 border-3 border-white shadow-md group-hover:scale-105 transition-transform">
            <AvatarImage src={avatarUrl} alt={name} />
            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-lg">
              {name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-grow">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{name}</h3>
            <p className="text-sm text-gray-600 leading-tight">{companySize} employees</p>
            <div className="flex items-center gap-1.5 mt-2">
              <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
              <span className="text-sm font-bold text-gray-700">{averageRating}</span>
              <span className="text-xs text-gray-500">({totalReviews} reviews)</span>
            </div>
          </div>
        </Link>
      </CardHeader>
      <CardContent className="p-5 flex-grow">
        <p className="text-sm text-gray-600 mb-4 text-justify">
          {truncatedDescription}
          {description.length > 100 && (
            <Link to={`/organization/profile/public/${id}`} className="text-blue-600 hover:underline ml-1 font-semibold">
              Read more
            </Link>
          )}
        </p>
        <div className="space-y-3 text-sm">
          <div className="flex items-center text-gray-700">
            <MapPin className="h-4 w-4 mr-3 text-gray-400 flex-shrink-0" />
            <span>{location}</span>
          </div>
          <div className="flex items-center text-gray-700">
            <Users className="h-4 w-4 mr-3 text-gray-400 flex-shrink-0" />
            <span className="font-semibold text-gray-800">{companySize}</span>
            <span className="text-gray-500 ml-1">employees</span>
          </div>
          <div className="flex items-center text-gray-700">
            <Building2 className="h-4 w-4 mr-3 text-gray-400 flex-shrink-0" />
            <span>{projectsCompleted} projects completed</span>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-gray-200/80 flex flex-wrap gap-2">
          {serviceAreas.slice(0, 3).map((area, index) => (
            <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-800 border border-blue-200/90 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {area}
            </Badge>
          ))}
          {serviceAreas.length > 3 && (
            <Badge variant="secondary" className="bg-gray-100 text-gray-700 border-gray-200/90 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              +{serviceAreas.length - 3} more
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 bg-gray-50/70">
        <div className="w-full flex gap-3">
          {showConnectionButton && userId ? (
            <>
              <ConnectionRequestButton
                targetUserId={userId}
                targetUserName={name}
                size="default"
                variant="outline"
                className="flex-1"
                onConnectionChange={onConnectionChange}
              />
              <Button
                className={`flex-1 h-10 rounded-lg font-semibold transition-all shadow-sm hover:shadow-md ${isSaved ? 'bg-green-100 text-green-700 border border-green-300 cursor-default' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
                onClick={() => !isSaved && onSave && onSave(id)}
                disabled={isSaved}
              >
                {isSaved ? 'Saved' : 'Save'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="w-full h-10 rounded-lg text-gray-700 font-semibold hover:bg-gray-200/70 transition-all border-gray-300">
                <MessageSquare className="h-4 w-4 mr-2" />
                Contact
              </Button>
              <Button
                className={`w-full h-10 rounded-lg font-semibold transition-all shadow-sm hover:shadow-md ${isSaved ? 'bg-green-100 text-green-700 border border-green-300 cursor-default' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
                onClick={() => !isSaved && onSave && onSave(id)}
                disabled={isSaved}
              >
                {isSaved ? 'Saved' : 'Save'}
              </Button>
            </>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default OrganizationCard; 