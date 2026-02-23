# Findbuy

Findbuy is a full-stack web application that connects local store owners with customers. Store owners can list their businesses and products, while customers can discover and navigate to nearby stores using an interactive map interface.

## Features

### For Customers
- **Interactive Map**: Browse stores on a real-time map with clustering for better performance
- **Store Discovery**: Search and filter stores by category, location, and business type
- **Product Browsing**: View detailed product listings for each store
- **Navigation**: Get directions and routing to stores using integrated map features
- **Location Services**: Automatic location detection and distance calculations

### For Store Owners
- **Store Management**: Create and manage store profiles with location, contact info, and categories
- **Product Management**: Add, edit, and remove products with pricing and descriptions
- **Dashboard**: Comprehensive dashboard to oversee store operations
- **Business Types**: Support for various business models (retail, service, etc.)

### Categories Supported
- Food & Dining
- Grocery & Supermarket
- Pharmacy & Health
- Fashion & Apparel
- Electronics
- Home & Furniture
- Automotive
- Beauty & Wellness
- Education & Training
- Repair & Maintenance
- Fitness & Sports
- Books & Stationery
- Art & Crafts
- Flowers & Gifts
- Other Services

## Tech Stack

### Frontend
- **React 19** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Leaflet** - Interactive maps with routing and clustering
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type-safe server code
- **SQLite** - Lightweight database with better-sqlite3
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd findbuy
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Setup**
   
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   JWT_SECRET=your-secret-key-here
   DATABASE_PATH=./database.db
   ```

5. **Start the development servers**

   **Terminal 1 - Server:**
   ```bash
   cd server
   npm run dev
   ```

   **Terminal 2 - Client:**
   ```bash
   cd client
   npm run dev
   ```

6. **Access the application**
   
   Open [http://localhost:5173](http://localhost:5173) in your browser

## Usage

### For New Users
1. Register an account as a customer or store owner
2. If registering as a store owner, complete your store profile
3. Start exploring stores or managing your business

### For Customers
- Use the map to find nearby stores
- Click on store markers to view details
- Browse products and get directions
- Filter by categories and search terms

### For Store Owners
- Access your dashboard to manage store information
- Add products with descriptions and prices
- Update store location and contact details
- Monitor your store's visibility on the map

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Stores
- `GET /api/stores` - Get all stores (with optional filters)
- `GET /api/stores/:id` - Get store details
- `POST /api/stores` - Create new store (owner only)
- `PUT /api/stores/:id` - Update store (owner only)
- `DELETE /api/stores/:id` - Delete store (owner only)

### Products
- `GET /api/products/store/:storeId` - Get products for a store
- `POST /api/products` - Add product (owner only)
- `PUT /api/products/:id` - Update product (owner only)
- `DELETE /api/products/:id` - Delete product (owner only)

## Project Structure

```
findbuy/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context providers
│   │   ├── lib/           # API and utilities
│   │   └── utils/         # Helper functions
│   ├── public/            # Static assets
│   └── package.json
├── server/                 # Node.js backend
│   ├── routes/            # API route handlers
│   ├── db.ts              # Database configuration
│   ├── index.ts           # Server entry point
│   └── package.json
└── README.md
```

## Development

### Available Scripts

**Client:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

**Server:**
- `npm run dev` - Start development server with nodemon
- `npm run start` - Start production server

### Database
The application uses SQLite for data persistence. The database file is created automatically on first run.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please contact the development team or create an issue in the repository.</content>
<parameter name="filePath">c:\Users\advantix-user-001\Documents\augusten\Findbuy\README.md