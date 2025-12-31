# Restaurant POS

A comprehensive Point of Sale (POS) system designed for restaurants, featuring a modern interface for order management, kitchen display, and administrative analytics.

## Features

- **POS Interface**: Intuitive touch-friendly interface for waitstaff to take orders efficiently.
- **Kitchen Display System (KDS)**: Real-time order updates for the kitchen staff to manage preparation workflow.
- **Dashboard**: Admin dashboard for analytics, menu management, and staff oversight.
- **Authentication**: Secure role-based access for different user types (Admin, Staff, Kitchen).
- **Payment Integration**: Integrated with Paystack for seamless payment processing.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Directory)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Components**: [Shadcn/UI](https://ui.shadcn.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) using [Mongoose](https://mongoosejs.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: [Zustand](https://docs.pmnd.rs/zustand)
- **Forms**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)

## Getting Started

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (version 20 or later recommended)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)

### Installation

1.  **Clone the repository:**

    ```bash
    git clone <repository-url>
    cd restaurant-pos
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    # or
    bun install
    ```

3.  **Environment Variables:**

    Create a `.env` file in the root directory and add the following variables:

    ```env
    MONGODB_URL=mongodb://localhost:27017/RestaurantPro # Or your MongoDB Atlas URL
    PAYSTACK_SECRET_KEY=your_paystack_secret_key
    NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=your_paystack_public_key
    ```

4.  **Run the development server:**

    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

- `app/`: Contains the application source code (Pages, Layouts, API routes).
    - `(auth)`: Authentication related pages.
    - `dashboard`: Admin dashboard pages.
    - `kitchen`: KDS interface.
    - `pos`: Point of Sale interface.
- `components/`: Reusable UI components.
- `lib/`: Utility functions, database models, and hooks.
    - `models`: Mongoose schemas.
    - `actions`: Server actions.
- `public/`: Static assets.

## Learn More

To learn more about the technologies used in this project:

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
