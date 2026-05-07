# Fifty Flowers App

A modern, production-ready flower management application built with React Router, featuring product CRUD operations, image management, and flexible data storage (JSON/PostgreSQL).

## Features Implemented

### Base Features
- ✅ Product CRUD operations (Create, Read, Update, Delete)
- ✅ Image upload and management with drag-and-drop
- ✅ Category filtering
- ✅ Search functionality with debounce
- ✅ Unit of sale selection (stem, bunch, bouquet)
- ✅ Stock quantity tracking
- ✅ Form validation with Zod schemas
- ✅ TypeScript strict mode enabled
- ✅ TailwindCSS styling with shadcn/ui components

### Bonus Features Implemented
- ✅ Sort by name and price (stem, bunch, bouquet)
- ✅ Search performance indicators (debounce time + query time)
- ✅ Dynamic unit selection based on sort type

### Extra Features
- ✅ Hexagonal architecture with adapter pattern for data storage
- ✅ Seed data with pre-loaded products
- ✅ Normalized database schema (separate tables for products, units, and images)
- ✅ Single form for both create and edit operations
- ✅ Environment variable `USE_DATABASE` to switch between JSON and PostgreSQL
- ✅ Image sync logic with set-based operations for drag-and-drop

## Architecture

### Hexagonal Architecture with Adapter Pattern

The application follows hexagonal architecture principles, separating the core domain logic from infrastructure concerns through the adapter pattern:

```
Domain Layer (Core)
├── Product interface
├── UnitOfSaleMap type
└── Zod validation schemas

Adapter Layer (Infrastructure)
├── JSON Product Repository
├── PostgreSQL Product Repository
└── Repository Factory
```

**Benefits:**
- Easy to switch between JSON and PostgreSQL storage
- Testable domain logic independent of storage implementation
- Clean separation of concerns
- Facilitates adding new storage backends

### Database Schema Normalization

The original exercise proposed a denormalized structure with embedded unit_of_sale data. We normalized this into separate tables for better data integrity and scalability:

- **Products table**: Core product information
- **UnitOfSales table**: Unit pricing and stock
- **UnitOfSaleImages table**: Image metadata

This normalization allows for:
- Better data integrity
- Efficient queries
- Scalability for large datasets
- Easier maintenance

### Seed Data

The application includes a seed script that pre-loads products from `data/seed/products.yaml`. This provides:
- Initial data for testing
- Consistent development environment
- Easy data migration between environments

### Environment Configuration

The `USE_DATABASE` environment variable controls the storage backend:
- `USE_DATABASE=false`: Uses JSON file storage (local development)
- `USE_DATABASE=true`: Uses PostgreSQL (production with Vercel)

### Vercel Deployment Considerations

When deploying to Vercel with JSON storage, file system operations are not supported in serverless environments. Therefore:
- PostgreSQL is recommended for Vercel deployments
- JSON storage works for local development
- Seed operations must run locally before deployment

## Clean Code Principles

### Separation of Independent Logic

The application separates concerns into distinct layers:
- Domain logic in `app/domain/`
- Repository implementations in `app/adapters/`
- UI components in `app/components/`
- Route handlers in `app/routes/`

### Image Sync Logic (Set-Based Operations)

For drag-and-drop image management, we implemented a set-based synchronization strategy:
- Compares original images with new images
- Identifies images to add, keep, and remove
- Uses set operations for efficient comparison
- Preserves order of images

This approach ensures efficient image updates without duplicates.

### Repository Factory Pattern

A factory pattern is used to instantiate the appropriate repository based on environment configuration:

```typescript
const repository = USE_DATABASE === 'true' 
  ? new PostgresProductRepository()
  : new JsonProductRepository();
```

This abstraction allows seamless switching between storage backends.

### Abstraction for Product Interface

The product interface is abstracted to work with different storage implementations:
- `Product` domain interface
- `ProductWithRelations` database type
- Repository adapters handle conversion between types
- Type-safe operations throughout

## Requirements

### Prerequisites
- Node.js 20+ 
- PostgreSQL 14+ (if using database mode)
- npm or yarn package manager

### Environment Variables

Create a `.env` file in the `fifty-flowers-app` directory:

```env
# Database Configuration
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require

# Storage Mode
USE_DATABASE=true  # Set to false for JSON storage
```

**Note:** The scripts in the `scripts/` directory require this `.env` file to be present.

## Getting Started

### Installation

1. Clone the repository
2. Navigate to the app directory
3. Install dependencies

```bash
cd fifty-flowers-app
npm install
```

### Database Setup (PostgreSQL Mode)

1. Run database migrations:
```bash
npm run db:push
```

2. Seed the database:
```bash
cd fifty-flowers-app
./scripts/seed-only.sh
```

Or manually:
```bash
DATABASE_URL="your_database_url" USE_DATABASE="true" npx tsx data/pg_data.ts
```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Production Build

Create a production build:

```bash
npm run build
```

## Docker Deployment

### Using Docker Compose

1. Ensure Docker and Docker Compose are installed
2. Create a `docker-compose.yml` file
3. Run the containers:

```bash
docker-compose up -d
```

### Manual Docker Build

```bash
docker build -t fifty-flowers-app .
docker run -p 3000:3000 fifty-flowers-app
```

## Deployment

### Vercel Deployment

The application is deployed on Vercel: **[https://fifty-flowers-app.vercel.app](https://fifty-flowers-app.vercel.app)**

For detailed deployment instructions, see [README_SETUP.md](../README_SETUP.md).

### Deployment Steps

For automated deployment, use the setup script:

```bash
cd fifty-flowers-app
./scripts/setup.sh
```

This script will:
1. Install dependencies
2. Run database migrations locally
3. Seed the database locally
4. Configure Vercel
5. Deploy to production

**Prerequisites:**
- Vercel CLI installed (`npm install -g vercel`)
- `.env` file configured in `fifty-flowers-app` directory
- Vercel account

For manual deployment:
1. Configure environment variables in Vercel dashboard
2. Run migrations locally before deployment
3. Seed database locally before deployment
4. Deploy to Vercel:
```bash
vercel --prod
```

## Tech Stack

- **Framework**: React Router 7
- **Language**: TypeScript (strict mode)
- **Styling**: TailwindCSS + shadcn/ui
- **Database**: PostgreSQL with Drizzle ORM
- **Validation**: Zod
- **UI Components**: Radix UI
- **Drag & Drop**: @dnd-kit
- **Forms**: react-hook-form

## License

Built with ❤️ using React Router.
