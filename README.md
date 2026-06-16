# 📦 Invify

A comprehensive invoice and inventory management system for small businesses and freelancers. Streamline your billing, track inventory, and manage finances effortlessly.

**Live Demo:** [https://invify-demo.vercel.app](https://invify-demo.vercel.app)

## ✨ Features

- **Invoice Generation** - Create professional invoices in minutes
- **Inventory Tracking** - Monitor stock levels and products
- **Customer Management** - Store and manage client information
- **Payment Tracking** - Track invoice payments and due dates
- **PDF Export** - Download invoices as professional PDFs
- **Email Integration** - Send invoices directly via email
- **Multi-User Support** - Collaborate with team members
- **Dashboard Analytics** - View business metrics and insights
- **Dark Mode** - Modern UI with dark theme support
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ or **npm** 9+
- **Supabase Account** - For database and authentication
- **SendGrid Account** - For email functionality (optional)
- **Environment Variables** - API keys from Supabase and SendGrid

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/jund-fauz/invify.git
   cd invify
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SENDGRID_API_KEY=your_sendgrid_api_key
   NODEMAILER_EMAIL=your_email@gmail.com
   NODEMAILER_PASSWORD=your_app_password
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### Building for Production

```bash
npm run build
npm start
```

## 🛠️ Tech Stack

### 🎨 Front-End
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Next JS](https://img.shields.io/badge/Next-black?style=for-the-badge&logo=next.js&logoColor=white)
![Radix UI](https://img.shields.io/badge/radix%20ui-161618.svg?style=for-the-badge&logo=radix-ui&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)

### 🔐 Authentication & Database
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

### 📧 Email & PDF Generation
![SendGrid](https://img.shields.io/badge/SendGrid-1E90FF?style=for-the-badge&logo=sendgrid&logoColor=white)
![Nodemailer](https://img.shields.io/badge/Nodemailer-339933?style=for-the-badge&logo=node.js&logoColor=white)
![React PDF](https://img.shields.io/badge/React%20PDF-EC1C24?style=for-the-badge&logo=pdf&logoColor=white)
![pdf-lib](https://img.shields.io/badge/pdf--lib-EC1C24?style=for-the-badge&logo=pdf&logoColor=white)

### 🎨 UI Components & Utilities
![Lucide React](https://img.shields.io/badge/Lucide%20React-FF6B6B?style=for-the-badge&logo=react&logoColor=white)
![Sonner](https://img.shields.io/badge/Sonner-000000?style=for-the-badge&logo=javascript&logoColor=white)
![next-themes](https://img.shields.io/badge/next--themes-000000?style=for-the-badge&logo=next.js&logoColor=white)
![date-fns](https://img.shields.io/badge/date--fns-770C53?style=for-the-badge&logo=javascript&logoColor=white)

### ⚙️ Build & Development
![ESLint](https://img.shields.io/badge/ESLint-4B3263?style=for-the-badge&logo=eslint&logoColor=white)
![PostCSS](https://img.shields.io/badge/PostCSS-DD3A0A?style=for-the-badge&logo=postcss&logoColor=white)
![NPM](https://img.shields.io/badge/NPM-%23CB3837.svg?style=for-the-badge&logo=npm&logoColor=white)

### 🚀 Deployment
![Vercel](https://img.shields.io/badge/vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white)

## 📁 Project Structure

```
invify/
├── app/                    # Next.js app directory
├── components/             # React components
├── lib/                    # Utility functions and helpers
├── public/                 # Static assets
├── package.json            # Project dependencies
├── tsconfig.json           # TypeScript configuration
├── tailwind.config.ts      # Tailwind CSS configuration
├── next.config.ts          # Next.js configuration
└── README.md               # This file
```

## 🎯 Usage

1. **Sign Up** - Create your business account
2. **Setup** - Configure your business details and tax settings
3. **Add Products** - Create products or services inventory
4. **Manage Customers** - Add client information
5. **Create Invoice** - Generate invoice for customers
6. **Send Invoice** - Email or download as PDF
7. **Track Payments** - Monitor payment status
8. **Analytics** - View business reports and insights

## 🔧 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙋 Support

If you have any questions or issues, please:
- Open an [Issue](https://github.com/jund-fauz/invify/issues)
- Check existing discussions
- Visit the live demo for examples

## 🔗 Links

- **Repository:** [jund-fauz/invify](https://github.com/jund-fauz/invify)
- **Live App:** [https://invify-demo.vercel.app](https://invify-demo.vercel.app)
- **Author:** [@jund-fauz](https://github.com/jund-fauz)

---

**Simplify your invoicing and inventory management! 📦✨**
