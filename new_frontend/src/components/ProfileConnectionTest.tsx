import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import ConsultantCard from './ConsultantCard';
import ConnectionRequestButton from './ConnectionRequestButton';

const ProfileConnectionTest: React.FC = () => {
  // Mock consultant data for testing
  const mockConsultants = [
    {
      id: '1',
      name: 'John Doe',
      title: 'Senior Software Engineer',
      avatarUrl: '',
      location: 'Toronto, ON',
      hourlyRate: '85',
      availability: 'Available for new projects',
      expertise: ['React', 'Node.js', 'TypeScript', 'AWS'],
      description: 'Experienced software engineer with 5+ years in full-stack development. Specialized in React, Node.js, and cloud technologies.',
      userId: 101
    },
    {
      id: '2',
      name: 'Jane Smith',
      title: 'UX/UI Designer',
      avatarUrl: '',
      location: 'Vancouver, BC',
      hourlyRate: '75',
      availability: 'Part-time availability',
      expertise: ['Figma', 'Adobe Creative Suite', 'User Research', 'Prototyping'],
      description: 'Creative UX/UI designer passionate about creating user-centered digital experiences. Expert in design systems and user research.',
      userId: 102
    },
    {
      id: '3',
      name: 'Bob Johnson',
      title: 'Data Scientist',
      avatarUrl: '',
      location: 'Montreal, QC',
      hourlyRate: '95',
      availability: 'Available immediately',
      expertise: ['Python', 'Machine Learning', 'SQL', 'TensorFlow'],
      description: 'Data scientist with expertise in machine learning and statistical analysis. Experienced in building predictive models and data pipelines.',
      userId: 103
    }
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile Connection Integration Test</CardTitle>
          <CardDescription>
            Test the connection functionality integrated into profile components
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Test 1: Connection Button Component */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Test 1: Connection Request Button</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Test User 1</h4>
                <p className="text-sm text-muted-foreground mb-3">Consultant</p>
                <ConnectionRequestButton
                  targetUserId={201}
                  targetUserName="John Doe"
                  size="default"
                />
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Test User 2</h4>
                <p className="text-sm text-muted-foreground mb-3">Organization</p>
                <ConnectionRequestButton
                  targetUserId={202}
                  targetUserName="Tech Corp"
                  size="sm"
                  variant="outline"
                />
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Test User 3</h4>
                <p className="text-sm text-muted-foreground mb-3">Consultant</p>
                <ConnectionRequestButton
                  targetUserId={203}
                  targetUserName="Sarah Wilson"
                  size="lg"
                  variant="ghost"
                />
              </div>
            </div>
          </div>

          {/* Test 2: Consultant Cards with Connection Buttons */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Test 2: Consultant Cards with Connection Integration</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {mockConsultants.map((consultant) => (
                <ConsultantCard
                  key={consultant.id}
                  id={consultant.id}
                  name={consultant.name}
                  title={consultant.title}
                  avatarUrl={consultant.avatarUrl}
                  location={consultant.location}
                  hourlyRate={consultant.hourlyRate}
                  availability={consultant.availability}
                  expertise={consultant.expertise}
                  description={consultant.description}
                  showConnectionButton={true}
                  userId={consultant.userId}
                  onSave={(id) => console.log('Saved consultant:', id)}
                  isSaved={false}
                />
              ))}
            </div>
          </div>

          {/* Test 3: Consultant Cards without Connection Buttons (Original) */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Test 3: Original Consultant Cards (No Connection)</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {mockConsultants.slice(0, 2).map((consultant) => (
                <ConsultantCard
                  key={`original-${consultant.id}`}
                  id={consultant.id}
                  name={consultant.name}
                  title={consultant.title}
                  avatarUrl={consultant.avatarUrl}
                  location={consultant.location}
                  hourlyRate={consultant.hourlyRate}
                  availability={consultant.availability}
                  expertise={consultant.expertise}
                  description={consultant.description}
                  showConnectionButton={false}
                  onSave={(id) => console.log('Saved consultant:', id)}
                  isSaved={false}
                />
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Test Instructions:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Click "Connect" buttons to test sending connection requests</li>
              <li>• Check that connection buttons appear in consultant cards when showConnectionButton=true</li>
              <li>• Verify that original message/save buttons appear when showConnectionButton=false</li>
              <li>• Test different button sizes and variants</li>
              <li>• Check that connection status updates correctly after actions</li>
            </ul>
          </div>

          {/* Component Status */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-medium text-green-900 mb-2">Integration Status:</h4>
            <ul className="text-sm text-green-800 space-y-1">
              <li>✅ ConnectionRequestButton integrated into ConsultantCard</li>
              <li>✅ ConnectionRequestButton added to Consultant Profile page</li>
              <li>✅ ConnectionRequestButton added to Organization Profile page</li>
              <li>✅ Conditional rendering based on showConnectionButton prop</li>
              <li>✅ Proper button sizing and styling integration</li>
            </ul>
          </div>

          {/* Integration Details */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Integration Details:</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• <strong>ConsultantCard:</strong> Added showConnectionButton and userId props</li>
              <li>• <strong>Consultant Profile:</strong> Connection button shows when viewing other profiles</li>
              <li>• <strong>Organization Profile:</strong> Connection button always visible for testing</li>
              <li>• <strong>Conditional Logic:</strong> Connection button replaces message button when enabled</li>
              <li>• <strong>Responsive Design:</strong> Buttons adapt to different screen sizes</li>
            </ul>
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileConnectionTest; 