# 🚀 AI Interview Question Generator v2.0

A modern, production-ready AI-powered interview question generator with comprehensive quiz system, analytics, and user management.

## ✨ Features

### 🎯 Core Features
- **AI-Powered Question Generation** using Google Gemini API
- **Interactive Quiz System** with real-time scoring
- **Comprehensive Analytics Dashboard** with performance tracking
- **Google OAuth Authentication** for secure user management
- **Modern Responsive UI** with Tailwind CSS and Framer Motion
- **Export Functionality** (JSON, TXT, PDF)
- **Admin Dashboard** for content management

### 🏗️ Technical Features
- **Next.js 13** with App Router
- **TypeScript** for type safety
- **SQLite Database** with proper schema design
- **NextAuth.js** for authentication
- **Rate Limiting** and security measures
- **Production-ready** deployment configuration

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Google Gemini API key
- Google OAuth credentials (for full functionality)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ai-interview-question-generator.git
   cd ai-interview-question-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

4. **Configure environment variables**
   ```env
   # Required
   GEMINI_API_KEY=your_gemini_api_key_here
   
   # Google OAuth (for full functionality)
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   
   # NextAuth Configuration
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_nextauth_secret_here
   
   # Optional
   NODE_ENV=development
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### Google Gemini API Setup
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env.local` file

### Google OAuth Setup
1. Go to [Google Cloud Console](https://console.developers.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy credentials to `.env.local`

## 📱 Usage

### Dashboard
- View your learning progress and statistics
- Track quiz performance over time
- Access quick actions for common tasks

### Question Generator
- Select job role, domain, difficulty, and question type
- Enter subject/topic for targeted questions
- Generate customized interview questions
- Export questions in multiple formats

### Quiz Mode
- Take interactive quizzes based on generated questions
- Real-time scoring and progress tracking
- Detailed explanations for each answer
- Performance analytics

### Analytics
- Comprehensive performance metrics
- Score trends and improvement tracking
- Study streak monitoring
- Detailed quiz history

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect your repository to Vercel**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your GitHub repository

2. **Configure environment variables**
   - Add all environment variables from `.env.local`
   - Update `NEXTAUTH_URL` to your Vercel domain

3. **Deploy**
   - Vercel will automatically deploy on every push to main branch

### Manual Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

3. **Configure reverse proxy** (nginx/Apache)
4. **Set up SSL certificates**

## 🗄️ Database

The application uses SQLite for development and can be easily migrated to PostgreSQL or MySQL for production.

### Schema
- **Users**: User authentication and profile data
- **Quiz Scores**: Detailed quiz results and analytics
- **Questions**: Generated questions and answers
- **User Sessions**: Session management and tracking

### Migration
```bash
npm run db:migrate
```

## 🔒 Security Features

- **Input Validation**: All user inputs are sanitized
- **Rate Limiting**: API endpoints are rate-limited
- **Authentication**: Secure Google OAuth integration
- **Data Protection**: Sensitive data is properly handled
- **CORS Protection**: Cross-origin requests are controlled

## 📊 API Endpoints

### Public Endpoints
- `POST /api/generate` - Generate interview questions
- `POST /api/generate-answer` - Generate answers for questions
- `POST /api/generate-quiz` - Generate quiz questions

### Authenticated Endpoints
- `GET /api/dashboard` - Get user dashboard data
- `POST /api/save-score` - Save quiz scores
- `GET /api/user-scores` - Get user quiz history
- `GET /api/user-stats` - Get user statistics

## 🛠️ Development

### Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Project Structure
```
├── components/          # React components
│   ├── layout/         # Layout components
│   ├── dashboard/      # Dashboard components
│   ├── generator/      # Question generator
│   └── quiz/          # Quiz components
├── lib/               # Utility libraries
├── pages/             # Next.js pages and API routes
├── styles/           # CSS styles
└── public/           # Static assets
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Project Wiki](https://github.com/yourusername/ai-interview-question-generator/wiki)
- **Issues**: [GitHub Issues](https://github.com/yourusername/ai-interview-question-generator/issues)
- **Email**: support@ai-interview-generator.com

## 🙏 Acknowledgments

- Google Gemini API for AI capabilities
- Next.js team for the amazing framework
- Tailwind CSS for styling utilities
- Vercel for deployment platform
- All contributors and users

---

**Made with ❤️ for better interviews**