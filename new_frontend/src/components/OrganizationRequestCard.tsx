import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MapPin, Building2, Users, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface OrganizationRequestCardProps {
  id: string;
  name: string;
  industry: string;
  avatarUrl?: string;
  location: string;
  size: string;
  description: string;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
}

const OrganizationRequestCard: React.FC<OrganizationRequestCardProps> = ({
  id,
  name,
  industry,
  avatarUrl,
  location,
  size,
  description,
  onAccept,
  onDecline
}) => {

  const truncatedDescription = description.length > 100
    ? `${description.substring(0, 100)}...`
    : description;

  const renderButtons = () => {
    return (
      <div className="flex w-full gap-3">
        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => onDecline && onDecline(id)}
        >
          <XCircle className="mr-2 h-4 w-4" />
          Decline
        </Button>
        <Button 
          className="w-full bg-green-600 hover:bg-green-700"
          onClick={() => onAccept && onAccept(id)}
        >
          <CheckCircle className="mr-2 h-4 w-4" />
          Accept
        </Button>
      </div>
    );
  };

  return (
    <Card className="border-gray-200/80 hover:shadow-lg transition-all duration-300 rounded-lg overflow-hidden flex flex-col h-full">
      <CardContent className="p-5 flex-grow">
          <div className="flex items-center gap-4 mb-4">
              <Avatar className="h-20 w-20">
                  <AvatarImage src={avatarUrl} alt={name} />
                  <AvatarFallback className="bg-blue-100 text-blue-600 font-bold text-xl">
                      {name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
              </Avatar>
              <div className="flex-grow">
                  <h3 className="text-xl font-bold text-gray-900">{name}</h3>
                  <p className="text-sm text-gray-600">{industry}</p>
              </div>
          </div>
          <p className="text-sm text-gray-700 mb-4">{truncatedDescription} <Link to={`/consultant/organization/${id}`} className="text-blue-600 hover:underline">Read more</Link></p>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center"><MapPin className="mr-2 h-4 w-4 text-gray-400" />{location}</div>
            <div className="flex items-center"><Building2 className="mr-2 h-4 w-4 text-gray-400" />{industry}</div>
            <div className="flex items-center"><Users className="mr-2 h-4 w-4 text-gray-400" />{size} employees</div>
          </div>
      </CardContent>
      <CardFooter className="p-4 bg-gray-50 border-t">
        {renderButtons()}
      </CardFooter>
    </Card>
  );
};

export default OrganizationRequestCard; 