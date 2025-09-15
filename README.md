# Tilawah Tracker

Tilawah Tracker is an Islamic habit tracking application built with Next.js, designed to help users track their Quran reading progress and other Islamic habits.

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- MySQL database
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory with the following variables:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=tilawah_tracker_db

   # JWT Authentication
   JWT_SECRET=your_jwt_secret_here

   # Base URL of your application
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Set up the database:**
   Execute the SQL script `init-db.sql` to create the database and tables:
   ```bash
   mysql -u root -p < init-db.sql
   ```
   
   Or manually create the database and tables using your preferred MySQL client.

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The application requires the following tables:
- `users`: Stores user information
- `habits`: Tracks user habits
- `daily_logs`: Daily habit tracking logs
- `quran_reading_logs`: Specific logs for Quran reading

## Learn More

To learn more about the technologies used in this project:
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://reactjs.org/docs/getting-started.html)
- [MySQL Documentation](https://dev.mysql.com/doc/)

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new).