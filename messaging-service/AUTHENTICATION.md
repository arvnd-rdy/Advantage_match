# Authentication Flow for Messaging Service

## How Authentication Works

### 1. Single Login Experience
- Users log in **once** through the main frontend
- The main backend (`/api/auth/login`) issues a JWT token
- This **same token** is used for all microservices including messaging

### 2. JWT Token Structure
```javascript
{
  "userId": 123,
  "email": "user@example.com",
  "role": "consultant", // or "organization", "admin"
  "iat": 1625097600,
  "exp": 1625184000
}
```

### 3. Authentication Flow

#### Frontend Login
```javascript
// 1. User logs in through main frontend
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

const { token } = await response.json();
localStorage.setItem('token', token);
```

#### Messaging Service Requests
```javascript
// 2. Same token used for messaging service
const token = localStorage.getItem('token');

// REST API calls
fetch('http://localhost:5001/api/messages/conversations/123', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Socket.IO connection
const socket = io('http://localhost:5001', {
  auth: {
    token: token
  }
});
```

### 4. Token Validation
Both services use the **same JWT secret** (`JWT_SECRET` in .env) to validate tokens:
- Main backend: `your-super-secret-jwt-key-change-this-in-production`
- Messaging service: `your-super-secret-jwt-key-change-this-in-production`

### 5. Security Considerations
- **Same Secret**: Both services must use identical JWT secrets
- **Token Expiration**: Tokens expire after 7 days (configurable)
- **No Database Lookups**: Messaging service trusts the JWT without database validation for performance
- **Role-based Access**: Both services support role-based authorization

## Frontend Integration Example

```javascript
// Login component
const login = async (email, password) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const { token } = await response.json();
  localStorage.setItem('token', token);
  
  // Now can use messaging service
  initializeMessaging(token);
};

// Messaging component
const initializeMessaging = (token) => {
  // Connect to messaging service
  const socket = io('http://localhost:5001', {
    auth: { token }
  });
  
  // API calls to messaging service
  fetch('http://localhost:5001/api/messages/conversations/123', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
};
```

## Environment Variables

Both services need the same JWT configuration:

```bash
# Main Backend (.env)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Messaging Service (.env)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h
```

## API Gateway Alternative (Future Enhancement)

For production, consider using an API Gateway to:
1. Handle authentication centrally
2. Route requests to appropriate microservices
3. Provide rate limiting and monitoring
4. Simplify frontend integration with single endpoint
