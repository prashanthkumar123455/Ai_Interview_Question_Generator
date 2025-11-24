# AI Interview Question Generator - Technical Documentation

## Project Overview

The AI Interview Question Generator is a comprehensive web application that leverages artificial intelligence to automatically generate customized interview questions. Built with Next.js, TypeScript, and Google's Gemini API, it provides a modern, scalable solution for interview preparation and recruitment processes.

## Architecture

### System Components

1. **Frontend Layer (Next.js/React)**
   - Modern React components with TypeScript
   - Tailwind CSS for styling
   - Framer Motion for animations
   - Responsive design for all devices

2. **Backend API Layer (Next.js API Routes)**
   - RESTful API endpoints
   - Input validation and sanitization
   - Rate limiting and security measures
   - Error handling and logging

3. **AI/NLP Layer (Google Gemini API)**
   - Question generation using AI
   - Answer generation for questions
   - Context-aware content creation
   - Fallback demo mode

4. **Database Layer (Planned)**
   - User management
   - Question storage and retrieval
   - Session management
   - Analytics and reporting

## File Structure

```
ai-interview-question-generator/
├── components/                 # React components
│   ├── AdminPanel/            # Admin interface
│   ├── DropDown/             # Difficulty selection
│   ├── DomainDropDown/       # Domain selection
│   ├── ExportButton/         # Export functionality
│   ├── GenerateButton/       # Question generation
│   ├── Github/              # GitHub integration
│   ├── Header/               # Application header
│   ├── Hero/                # Main hero section
│   ├── Instruction/          # UI instructions
│   ├── JobRoleDropDown/      # Job role selection
│   ├── LoadingDots/         # Loading animation
│   ├── QuestionTypeDropDown/ # Question type selection
│   ├── ResizablePanel/      # Resizable UI panel
│   └── TextArea/            # Subject input
├── lib/                      # Utility libraries
│   ├── database.ts          # Database models and operations
│   └── security.ts          # Security utilities
├── pages/                    # Next.js pages and API routes
│   ├── api/                 # API endpoints
│   │   ├── generate.ts      # Question generation API
│   │   ├── generate-answer.ts # Answer generation API
│   │   └── hello.ts         # Test endpoint
│   ├── _app.tsx            # App configuration
│   ├── _document.tsx        # Document configuration
│   └── index.tsx           # Main application page
├── public/                   # Static assets
├── styles/                   # CSS styles
├── .env.example             # Environment variables template
├── package.json             # Dependencies and scripts
├── README.md               # Project documentation
└── tsconfig.json           # TypeScript configuration
```

## API Endpoints

### POST /api/generate
Generates interview questions based on user parameters.

**Request Body:**
```json
{
  "prompt": "Generate questions about React",
  "jobRole": "Software Engineer",
  "domain": "Frontend",
  "difficulty": "Advanced",
  "questionType": "Theory",
  "subject": "React hooks"
}
```

**Response:**
- Success: Generated questions as text
- Error: JSON error object with details

### POST /api/generate-answer
Generates comprehensive answers for specific questions.

**Request Body:**
```json
{
  "question": "What is React?"
}
```

**Response:**
- Success: Generated answer as text
- Error: JSON error object with details

## Security Features

### Input Validation
- All user inputs are sanitized
- Request validation for API endpoints
- Parameter validation for question generation
- Content-Type and body size validation

### Rate Limiting
- 20 requests per minute per IP address
- Automatic cleanup of expired entries
- Configurable limits for different endpoints

### Data Sanitization
- HTML tag removal
- JavaScript protocol filtering
- Event handler removal
- Length limitations

## Environment Variables

```bash
# Required
GEMINI_API_KEY=your_gemini_api_key_here

# Optional (for future features)
DATABASE_URL=sqlite:./database.sqlite
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
PORT=3000
```

## Database Schema (Planned)

### Users Table
```sql
CREATE TABLE users (
  user_id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Questions Table
```sql
CREATE TABLE questions (
  question_id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  question_text TEXT NOT NULL,
  question_type ENUM('Theory', 'MCQ', 'Coding', 'Behavioral', 'System Design') NOT NULL,
  domain VARCHAR(50) NOT NULL,
  difficulty_level ENUM('Beginner', 'Intermediate', 'Advanced') NOT NULL,
  topic VARCHAR(200) NOT NULL,
  job_role VARCHAR(100) NOT NULL,
  answer TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

### Sessions Table
```sql
CREATE TABLE sessions (
  session_id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  session_data JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
1. Build the application: `npm run build`
2. Start production server: `npm start`
3. Configure reverse proxy (nginx/Apache)
4. Set up SSL certificates

## Development

### Prerequisites
- Node.js 18+
- npm or yarn
- Google Gemini API key

### Setup
1. Clone repository
2. Install dependencies: `npm install`
3. Copy environment file: `cp .env.example .env.local`
4. Add your Gemini API key to `.env.local`
5. Start development server: `npm run dev`

### Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Testing

### Manual Testing
1. Test question generation with different parameters
2. Verify export functionality (JSON, CSV, PDF)
3. Test admin panel access
4. Validate security measures

### Automated Testing (Planned)
- Unit tests for utility functions
- Integration tests for API endpoints
- E2E tests for user workflows

## Performance Considerations

### Frontend
- Code splitting with Next.js
- Image optimization
- Lazy loading of components
- Efficient state management

### Backend
- API response caching
- Database query optimization
- Rate limiting implementation
- Error handling and logging

## Monitoring and Analytics

### Planned Features
- User activity tracking
- Question generation analytics
- Performance monitoring
- Error logging and reporting

## Future Enhancements

1. **Database Integration**
   - User authentication and management
   - Question storage and retrieval
   - Session persistence

2. **Advanced AI Features**
   - Multiple AI provider support
   - Custom AI model training
   - Context-aware question generation

3. **Collaboration Features**
   - Team workspaces
   - Question sharing
   - Collaborative editing

4. **Analytics Dashboard**
   - Usage statistics
   - Performance metrics
   - User behavior analysis

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Email: your-email@example.com
- Documentation: [Project Wiki](https://github.com/yourusername/ai-interview-question-generator/wiki)
