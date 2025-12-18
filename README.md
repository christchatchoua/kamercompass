# KamerCompass

Community-driven tourism and short-stay discovery platform for Douala, Cameroon.

## 🎯 Project Overview

KamerCompass is a full-stack MERN application that allows:
- **Travelers** to discover hotels, apartments, houses, rooms, restaurants, and places in Douala
- **Locals and businesses** to list their properties and venues
- **Users** to rate, review, and save favorite listings
- **Admins** to moderate content and manage users

## 📁 Project Structure

```
kamercompass/
├── backend/              # Node.js + Express API
│   ├── config/          # Database configuration
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Auth, upload, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── uploads/         # Uploaded images (created automatically)
│   ├── package.json
│   └── server.js
│
├── frontend/            # React + Vite application
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── context/     # React context (Auth)
│   │   ├── pages/       # Page components
│   │   ├── utils/       # API utilities
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```bash
# .env
MONGODB_URI=mongodb://localhost:27017/kamercompass
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
```

4. Make sure MongoDB is running:
   - **Local MongoDB**: Start with `mongod` or `brew services start mongodb-community`
   - **MongoDB Atlas**: Use your connection string in `MONGODB_URI`

5. Start the backend server:
```bash
npm run dev
```

The backend API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create a `.env` file if you need to change the API URL:
```bash
# .env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 🔑 Features

### User Features
- ✅ User registration and authentication (JWT)
- ✅ Browse listings with search and filters
- ✅ View detailed listing information with maps
- ✅ Rate and review listings
- ✅ Save favorites
- ✅ Create and manage own listings (hosts)

### Admin Features
- ✅ Approve/suspend listings
- ✅ Moderate reviews
- ✅ Manage users (suspend/unsuspend)

### Listing Features
- ✅ Multiple listing types: hotel, apartment, house, room, restaurant, place
- ✅ Image upload (up to 10 images per listing)
- ✅ Interactive maps using Leaflet + OpenStreetMap
- ✅ Location-based search
- ✅ Price filtering
- ✅ Rating and review system
- ✅ Direct contact via phone/WhatsApp

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken) with bcrypt
- **File Upload**: Multer
- **Validation**: express-validator
- **Security**: express-rate-limit, CORS

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Maps**: Leaflet.js + React Leaflet
- **Styling**: CSS with CSS Variables

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Listings
- `GET /api/listings` - Get all listings (with filters)
- `GET /api/listings/:id` - Get single listing
- `POST /api/listings` - Create listing (protected, host/admin)
- `PUT /api/listings/:id` - Update listing (protected, owner/admin)
- `DELETE /api/listings/:id` - Delete listing (protected, owner/admin)
- `GET /api/listings/my/listings` - Get user's listings (protected)

### Reviews
- `GET /api/reviews/listing/:listingId` - Get reviews for a listing
- `GET /api/reviews/listing/:listingId/my` - Get user's review (protected)
- `POST /api/reviews` - Create review (protected)
- `PUT /api/reviews/:id` - Update review (protected, owner/admin)
- `DELETE /api/reviews/:id` - Delete review (protected, owner/admin)

### Favorites
- `GET /api/favorites` - Get user's favorites (protected)
- `POST /api/favorites` - Add to favorites (protected)
- `DELETE /api/favorites/:listingId` - Remove from favorites (protected)
- `GET /api/favorites/check/:listingId` - Check if favorited (protected)

### Admin
- `GET /api/admin/listings/pending` - Get pending listings
- `GET /api/admin/listings` - Get all listings
- `PUT /api/admin/listings/:id/approve` - Approve listing
- `PUT /api/admin/listings/:id/suspend` - Suspend listing
- `GET /api/admin/reviews/pending` - Get pending reviews
- `PUT /api/admin/reviews/:id/approve` - Approve review
- `PUT /api/admin/reviews/:id/suspend` - Suspend review
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/suspend` - Suspend user
- `PUT /api/admin/users/:id/unsuspend` - Unsuspend user

## 🔐 User Roles

- **visitor** - Default role (browsing only)
- **user** - Can rate, review, favorite
- **host** - Can create and manage listings
- **admin** - Full access including moderation

## 📝 Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb://localhost:27017/kamercompass
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## 🎨 UX Features

- ✅ Responsive design (mobile-first)
- ✅ Clean, modern UI with proper spacing
- ✅ Loading states and error handling
- ✅ Empty states for better UX
- ✅ Smooth transitions and hover effects
- ✅ Accessible forms and navigation
- ✅ Optimized for low-bandwidth environments

## 📸 Image Upload

- Images are stored locally in `backend/uploads/`
- Supported formats: All image formats
- Max file size: 5MB per image
- Max images per listing: 10
- Images are served at `/uploads/:filename`

## 🗺️ Map Integration

- Uses Leaflet.js with OpenStreetMap tiles (no Google API required)
- Interactive map for listing locations
- Click to set coordinates when creating/editing listings
- View all listings on map
- Direct link to OpenStreetMap for directions

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting (configured in express-rate-limit)
- CORS protection
- Protected routes middleware

## 🚦 Running the Application

1. **Start MongoDB** (if running locally)

2. **Start Backend**:
```bash
cd backend
npm run dev
```

3. **Start Frontend** (in a new terminal):
```bash
cd frontend
npm run dev
```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📦 Production Build

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview  # Preview production build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

ISC

## 👤 Author

Built for the Douala community

---

**Note**: Make sure to change `JWT_SECRET` to a secure random string in production!
