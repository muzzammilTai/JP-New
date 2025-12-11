# FarmStay Booking Platform

A comprehensive booking platform for farmstays, homestays, and villas. Built with React, Node.js, and MongoDB.

## Features

- **User Authentication**: Secure JWT-based authentication with role-based access
- **Accommodation Booking**: Browse and book farmstays, homestays, and villas
- **Admin Dashboard**: Manage accommodations, bookings, and users
- **Payment Integration**: Stripe payment processing
- **Image Management**: Cloudinary integration for image uploads
- **Responsive Design**: Mobile-friendly interface
- **Search & Filter**: Advanced search and filtering capabilities

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Toastify
- Stripe React

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Cloudinary
- Stripe
- Multer for file uploads

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context providers
│   │   ├── services/      # API service modules
│   │   └── assets/        # Static assets
│   └── public/            # Public assets
├── server/                # Backend Node.js application
│   ├── src/
│   │   ├── config/        # Configuration files
│   │   ├── controller/    # Route controllers
│   │   ├── middlewares/   # Express middlewares
│   │   ├── models/        # MongoDB models
│   │   └── routes/        # API routes
│   └── tmp/              # Temporary file uploads
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd farmstay-booking-platform
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**

   Create environment files for both client and server:

   **Client (.env)**
   ```env
   VITE_BASE_URL=http://localhost:5000
   VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
   VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_cloudinary_upload_preset
   ```

   **Server (.env)**
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/farmstay_booking
   JWT_SECRET=your_jwt_secret_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   STRIPE_SECRET_KEY=your_stripe_secret_key
   NODE_ENV=development
   ```

4. **Start the development servers**
   ```bash
   npm run dev
   ```

   This will start both the frontend (port 3000) and backend (port 5000) servers.

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/user-auth` - Verify user authentication
- `GET /api/auth/admin-auth` - Verify admin authentication

### Accommodations
- `GET /api/post/get-posts` - Get all accommodations
- `GET /api/post/get-post/:slug` - Get accommodation by slug
- `POST /api/post/create-post` - Create new accommodation (admin)
- `PUT /api/post/update-post/:id` - Update accommodation (admin)
- `DELETE /api/post/delete-post/:id` - Delete accommodation (admin)

### Categories
- `GET /api/category/get-category` - Get all categories
- `POST /api/category/create-category` - Create category (admin)

### Bookings
- `POST /api/booking/create-booking` - Create new booking
- `GET /api/booking/user-bookings` - Get user's bookings
- `GET /api/booking/all-bookings` - Get all bookings (admin)
- `PATCH /api/booking/update-status/:id` - Update booking status (admin)
- `DELETE /api/booking/cancel/:id` - Cancel booking

## Authentication & Authorization

The application uses JWT tokens for authentication with the following features:

- **Token Expiration**: 7 days
- **Automatic Token Refresh**: Handled by axios interceptors
- **Role-based Access**: User and Admin roles
- **Secure Storage**: Tokens stored in localStorage/sessionStorage

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

For support, email support@farmstay-booking.com or create an issue in the repository.
