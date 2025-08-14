import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import ConnectionRequestButton from './ConnectionRequestButton';
import ConnectionManager from './ConnectionManager';

const ConnectionTest: React.FC = () => {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Connection System Test</CardTitle>
          <CardDescription>
            Test the LinkedIn-style connection system components
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Test Connection Request Button */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Connection Request Button Test</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Test User 1</h4>
                <p className="text-sm text-muted-foreground mb-3">Consultant</p>
                <ConnectionRequestButton
                  targetUserId={1}
                  targetUserName="John Doe"
                  size="default"
                />
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Test User 2</h4>
                <p className="text-sm text-muted-foreground mb-3">Organization</p>
                <ConnectionRequestButton
                  targetUserId={2}
                  targetUserName="Jane Smith"
                  size="sm"
                  variant="outline"
                />
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Test User 3</h4>
                <p className="text-sm text-muted-foreground mb-3">Consultant</p>
                <ConnectionRequestButton
                  targetUserId={3}
                  targetUserName="Bob Johnson"
                  size="lg"
                  variant="ghost"
                />
              </div>
            </div>
          </div>

          {/* Test Connection Manager */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Connection Manager Test</h3>
            <ConnectionManager />
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Test Instructions:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Click "Connect" buttons to test sending connection requests</li>
              <li>• Use the Connection Manager tabs to view different connection states</li>
              <li>• Test accepting/rejecting connection requests</li>
              <li>• Test removing existing connections</li>
              <li>• Check that the UI updates correctly after each action</li>
            </ul>
          </div>

          {/* Component Status */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-medium text-green-900 mb-2">Component Status:</h4>
            <ul className="text-sm text-green-800 space-y-1">
              <li>✅ ConnectionRequestButton - Ready for testing</li>
              <li>✅ ConnectionManager - Ready for testing</li>
              <li>✅ ConnectionService - API integration ready</li>
              <li>✅ TypeScript interfaces - Type safety implemented</li>
              <li>✅ UI Components - shadcn/ui integration complete</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConnectionTest; 