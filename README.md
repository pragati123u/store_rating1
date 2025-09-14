# Store Rating Application

A full-stack web application that allows users to submit ratings for stores registered on the platform. Built with Express.js, React.js, and PostgreSQL.

## Features

### User Roles
- **System Administrator**: Can manage users, stores, and view platform statistics
- **Normal User**: Can browse stores, submit ratings, and manage their profile
- **Store Owner**: Can view ratings for their store and manage their store information

### Key Functionalities
- User authentication and authorization
- Store browsing and rating system (1-5 stars)
- Role-based access control
- Admin dashboard with statistics
- Store owner dashboard
- Form validations and error handling
- Responsive design

## Tech Stack

### Backend
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: Helmet, bcryptjs, rate limiting

### Frontend
- **Framework**: React.js with TypeScript
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Yup validation
- **UI**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd store-rating-app
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up PostgreSQL database**
   - Create a new database named `store_rating_db`
   - Update the database credentials in `server/.env`

4. **Initialize the database**
   ```bash
   cd server
   npm run init-db
   ```

5. **Start the application**
   ```bash
   # From the root directory
   npm run dev
   ```

   This will start both the backend server (port 5000) and frontend development server (port 3000).

## Environment Variables

### Backend (.env)
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Database Schema

### Users Table
- `id` (Primary Key)
- `name` (20-60 characters)
- `email` (Unique)
- `password` (Hashed)
- `address` (Max 400 characters)
- `role` (admin, user, store_owner)
- `created_at`, `updated_at`

### Stores Table
- `id` (Primary Key)
- `name`
- `email` (Unique)
- `address`
- `owner_id` (Foreign Key to Users)
- `created_at`, `updated_at`

### Ratings Table
- `id` (Primary Key)
- `user_id` (Foreign Key to Users)
- `store_id` (Foreign Key to Stores)
- `rating` (1-5)
- `created_at`, `updated_at`
- Unique constraint on (user_id, store_id)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/password` - Update password
- `POST /api/auth/logout` - Logout user

### Stores
- `GET /api/stores` - Get all stores (with user ratings)
- `GET /api/stores/:id` - Get store by ID
- `POST /api/stores` - Create store (Admin only)
- `PUT /api/stores/:id` - Update store (Admin only)
- `DELETE /api/stores/:id` - Delete store (Admin only)

### Ratings
- `POST /api/ratings/:storeId` - Submit/update rating
- `GET /api/ratings/:storeId` - Get user's rating for store
- `DELETE /api/ratings/:storeId` - Delete rating
- `GET /api/ratings/store/:storeId` - Get all ratings for store (Store Owner/Admin)

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/users` - Get all users with filtering
- `GET /api/admin/stores` - Get all stores with filtering
- `POST /api/admin/users` - Create user
- `GET /api/admin/users/:id` - Get user details
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user

### Store Owner
- `GET /api/store-owner/dashboard` - Get store owner dashboard
- `GET /api/store-owner/store` - Get store details
- `GET /api/store-owner/ratings` - Get store ratings

## Form Validations

### User Registration/Update
- **Name**: 20-60 characters
- **Email**: Valid email format
- **Password**: 8-16 characters, must include uppercase letter and special character
- **Address**: Maximum 400 characters

### Store Creation/Update
- **Name**: Required
- **Email**: Valid email format
- **Address**: Maximum 400 characters

### Rating Submission
- **Rating**: Integer between 1-5

## Usage

1. **Register/Login**: Create an account or login to access the platform
2. **Browse Stores**: View all available stores with their ratings
3. **Rate Stores**: Submit ratings for stores (1-5 stars)
4. **Admin Panel**: Manage users and stores (Admin role only)
5. **Store Owner Dashboard**: View ratings for your store (Store Owner role only)

## Development

### Backend Development
```bash
cd server
npm run dev
```

### Frontend Development
```bash
cd client
npm start
```

### Database Management
```bash
cd server
npm run init-db  # Initialize database schema
```

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS configuration
- Helmet for security headers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
