import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MapPin, Clock, DollarSign, Star, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface RequestCardProps {
  id: string;
  name: string;
  title: string;
  avatarUrl?: string;
  location: string;
  hourlyRate: string;
  availability: string;
  expertise: string[];
  description: string;
  rating: number;
  reviews: number;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
}

const RequestCard: React.FC<RequestCardProps> = ({
  id,
  name,
  title,
  avatarUrl,
  location,
  hourlyRate,
  availability,
  expertise,
  description,
  rating,
  reviews,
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
                  <p className="text-sm text-gray-600">{title}</p>
                  <div className="flex items-center gap-1 mt-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-bold text-gray-700">{rating}</span>
                      <span className="text-xs text-gray-500">({reviews} reviews)</span>
                  </div>
              </div>
          </div>
          <p className="text-sm text-gray-700 mb-4">{truncatedDescription} <Link to={`/organization/consultant/${id}`} className="text-blue-600 hover:underline">Read more</Link></p>
          <div className="flex flex-wrap gap-2 mb-4">
              {expertise.slice(0, 3).map((skill, index) => (
                  <Badge key={index} variant="secondary">{skill}</Badge>
              ))}
          </div>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center"><MapPin className="mr-2 h-4 w-4 text-gray-400" />{location}</div>
            <div className="flex items-center"><DollarSign className="mr-2 h-4 w-4 text-gray-400" />{hourlyRate} / hour</div>
            <div className="flex items-center"><Clock className="mr-2 h-4 w-4 text-gray-400" />{availability}</div>
          </div>
      </CardContent>
      <CardFooter className="p-4 bg-gray-50 border-t">
        {renderButtons()}
      </CardFooter>
    </Card>
  );
};

export default RequestCard; 