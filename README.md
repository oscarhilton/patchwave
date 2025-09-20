# Patchwave

A collaborative audio production platform built with Next.js, TypeScript, and Web Audio API.

## 🎵 Features

- **Real-time Collaboration**: Work on audio projects with multiple users simultaneously
- **Web Audio Engine**: High-performance audio processing in the browser
- **Visual Flow Editor**: Drag-and-drop interface for audio routing and effects
- **Export & Rendering**: Export your projects in various audio formats
- **Offline Support**: Continue working even without internet connection
- **Mobile Responsive**: Optimized for desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm 9+
- Modern web browser with Web Audio API support

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/patchwave.git
   cd patchwave
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
patchwave/
├── .github/                 # GitHub workflows and templates
├── docs/                   # Documentation
├── src/
│   ├── app/               # Next.js App Router pages
│   ├── components/        # React components
│   │   ├── ui/           # shadcn/ui components
│   │   └── layout/       # Layout components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Helper utilities
│   └── constants/        # Application constants
├── tickets/              # Project tickets and tasks
└── public/               # Static assets
```

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run type-check` - Run TypeScript type checking

### Code Quality

This project uses several tools to maintain code quality:

- **ESLint** - JavaScript/TypeScript linting
- **Prettier** - Code formatting
- **Husky** - Git hooks for pre-commit checks
- **lint-staged** - Run linters on staged files

### Pre-commit Hooks

Before each commit, the following checks are automatically run:

- ESLint checks
- Prettier formatting
- TypeScript type checking

## 🎨 Design System

The project uses a comprehensive design system built on:

- **Tailwind CSS v4** - Utility-first CSS framework
- **shadcn/ui** - Accessible component library
- **Design Tokens** - Consistent spacing, colors, and typography

### Color Palette

- **Primary**: Audio waveform inspired blues
- **Secondary**: Sound frequency purples
- **Accent**: Audio visualizer greens
- **Neutral**: Clean grays for UI elements

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/patchwave"

# Authentication
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# File Storage
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_REGION="us-east-1"
S3_BUCKET_NAME="patchwave-uploads"

# Audio Processing
MAX_AUDIO_FILE_SIZE="100MB"
SUPPORTED_AUDIO_FORMATS="wav,mp3,flac,aiff"
```

### TypeScript Configuration

The project uses strict TypeScript configuration with:

- Strict null checks
- No implicit any
- Unused variable detection
- Path aliases for clean imports

## 🚀 Deployment

### Production Build

```bash
npm run build
npm run start
```

### Docker (Optional)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Setup

1. **Staging**: Automatically deploys from `develop` branch
2. **Production**: Automatically deploys from `main` branch

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

- **Unit Tests**: Individual component and function testing
- **Integration Tests**: API and database interaction testing
- **E2E Tests**: Full user workflow testing
- **Audio Tests**: Web Audio API functionality testing

## 📚 Documentation

- [Technical Specification](./docs/TECHNICAL_SPEC.md)
- [API Documentation](./docs/API.md)
- [Component Library](./docs/COMPONENTS.md)
- [Audio Engine Guide](./docs/AUDIO_ENGINE.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Write tests for new features
- Update documentation as needed
- Ensure all CI checks pass

## 🐛 Troubleshooting

### Common Issues

**Audio not working:**

- Ensure browser supports Web Audio API
- Check browser permissions for microphone/audio
- Verify audio context is not suspended

**Build failures:**

- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run type-check`
- Verify all imports are correct

**Performance issues:**

- Check browser developer tools for memory leaks
- Monitor Web Audio API performance
- Verify audio buffer sizes are appropriate

### Getting Help

- Check existing [Issues](https://github.com/yourusername/patchwave/issues)
- Create a new issue with detailed information
- Join our Discord community (coming soon)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [shadcn/ui](https://ui.shadcn.com/) - Component library
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) - Audio processing
- [React Flow](https://reactflow.dev/) - Flow editor
- [Yjs](https://github.com/yjs/yjs) - Real-time collaboration

## 📈 Roadmap

- [ ] Real-time collaboration with Yjs
- [ ] Advanced audio effects and filters
- [ ] MIDI controller support
- [ ] Cloud storage integration
- [ ] Mobile app (React Native)
- [ ] Plugin system for custom effects
- [ ] Advanced export options (MP3, FLAC, etc.)

---

**Made with ❤️ for the audio community**
