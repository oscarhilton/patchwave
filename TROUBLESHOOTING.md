# Troubleshooting Guide

This guide helps you resolve common issues when developing or using Patchwave.

## 🚨 Common Issues

### Development Server Issues

#### "Cannot find module" errors

**Problem**: Module resolution errors during development.

**Solutions**:

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript configuration
npm run type-check

# Verify import paths
npm run lint
```

#### Port already in use

**Problem**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solutions**:

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
npm run dev -- -p 3001
```

#### Build failures

**Problem**: `npm run build` fails with various errors.

**Solutions**:

```bash
# Check for TypeScript errors
npm run type-check

# Check for linting errors
npm run lint

# Check for formatting issues
npm run format:check

# Fix formatting issues
npm run format

# Clear Next.js cache
rm -rf .next
npm run build
```

### Audio Issues

#### Audio not playing

**Problem**: Audio files don't play or produce no sound.

**Solutions**:

1. **Check browser permissions**:

   ```javascript
   // Check if audio context is suspended
   if (audioContext.state === "suspended") {
     await audioContext.resume();
   }
   ```

2. **Verify audio file format**:
   - Supported formats: WAV, MP3, FLAC, AIFF
   - Check file is not corrupted
   - Ensure file size is within limits

3. **Check browser compatibility**:
   - Chrome/Edge: Full support
   - Firefox: Full support
   - Safari: Limited support (may need user interaction)

#### Audio context suspended

**Problem**: `AudioContext is suspended` error.

**Solutions**:

```javascript
// Resume audio context on user interaction
document.addEventListener(
  "click",
  async () => {
    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }
  },
  { once: true }
);
```

#### Audio glitches or distortion

**Problem**: Audio playback has glitches, clicks, or distortion.

**Solutions**:

1. **Check buffer size**:

   ```javascript
   // Use appropriate buffer size
   const audioContext = new AudioContext({
     sampleRate: 44100,
     latencyHint: "interactive",
   });
   ```

2. **Implement proper audio node cleanup**:

   ```javascript
   // Clean up audio nodes
   audioNode.disconnect();
   audioNode = null;
   ```

3. **Check for memory leaks**:
   - Monitor Web Audio API nodes
   - Use browser DevTools Performance tab

### TypeScript Issues

#### Type errors

**Problem**: TypeScript compilation errors.

**Solutions**:

```bash
# Check specific file
npx tsc --noEmit src/components/MyComponent.tsx

# Check all files
npm run type-check

# Fix common issues
# 1. Add missing type annotations
# 2. Import missing types
# 3. Fix interface definitions
```

#### Module resolution errors

**Problem**: Cannot find module or type definitions.

**Solutions**:

```bash
# Install missing type definitions
npm install --save-dev @types/package-name

# Check tsconfig.json paths
# Verify import statements
# Check file extensions
```

### Styling Issues

#### Tailwind classes not working

**Problem**: Tailwind CSS classes not applying.

**Solutions**:

1. **Check Tailwind configuration**:

   ```bash
   # Verify Tailwind is properly configured
   npm run build
   ```

2. **Check class names**:
   - Use correct Tailwind class names
   - Check for typos
   - Verify responsive prefixes

3. **Check CSS purging**:
   - Ensure classes are not purged
   - Add classes to safelist if needed

#### Dark mode not working

**Problem**: Dark mode toggle doesn't work.

**Solutions**:

```javascript
// Check if dark mode is properly implemented
const isDark = document.documentElement.classList.contains("dark");

// Toggle dark mode
document.documentElement.classList.toggle("dark");
```

### Performance Issues

#### Slow build times

**Problem**: `npm run build` takes too long.

**Solutions**:

```bash
# Clear caches
rm -rf .next node_modules/.cache

# Use faster package manager
npm install -g pnpm
pnpm install
pnpm build

# Check for large dependencies
npm run analyze
```

#### Slow development server

**Problem**: Development server is slow or unresponsive.

**Solutions**:

1. **Check file watching**:

   ```bash
   # Increase file watcher limit (Linux/macOS)
   echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
   sudo sysctl -p
   ```

2. **Exclude unnecessary files**:
   ```javascript
   // next.config.js
   module.exports = {
     webpack: config => {
       config.watchOptions = {
         ignored: ["**/node_modules/**", "**/.git/**"],
       };
       return config;
     },
   };
   ```

#### Memory leaks

**Problem**: Browser memory usage increases over time.

**Solutions**:

1. **Check for event listeners**:

   ```javascript
   // Clean up event listeners
   useEffect(() => {
     const handleResize = () => {};
     window.addEventListener("resize", handleResize);

     return () => {
       window.removeEventListener("resize", handleResize);
     };
   }, []);
   ```

2. **Check for audio nodes**:
   ```javascript
   // Clean up audio nodes
   useEffect(() => {
     return () => {
       audioNode?.disconnect();
     };
   }, []);
   ```

### Git Issues

#### Pre-commit hooks failing

**Problem**: Git pre-commit hooks fail with linting or formatting errors.

**Solutions**:

```bash
# Fix linting issues
npm run lint:fix

# Fix formatting issues
npm run format

# Skip hooks temporarily (not recommended)
git commit --no-verify -m "commit message"
```

#### Husky not working

**Problem**: Pre-commit hooks not running.

**Solutions**:

```bash
# Reinstall Husky
npm uninstall husky
npm install --save-dev husky
npx husky init

# Check file permissions
chmod +x .husky/pre-commit
```

### Environment Issues

#### Environment variables not loading

**Problem**: Environment variables are undefined.

**Solutions**:

1. **Check file naming**:
   - Use `.env.local` for local development
   - Use `.env.production` for production

2. **Check variable naming**:

   ```bash
   # Variables must start with NEXT_PUBLIC_ for client-side
   NEXT_PUBLIC_API_URL=http://localhost:3000/api

   # Server-side variables
   DATABASE_URL=postgresql://...
   ```

3. **Restart development server**:
   ```bash
   # Stop and restart
   npm run dev
   ```

#### Database connection issues

**Problem**: Cannot connect to database.

**Solutions**:

```bash
# Check database is running
pg_isready -h localhost -p 5432

# Check connection string
echo $DATABASE_URL

# Run database migrations
npx prisma migrate dev
```

## 🔧 Debugging Tools

### Browser DevTools

1. **Console**:
   - Check for JavaScript errors
   - Monitor Web Audio API warnings
   - Use `console.log` for debugging

2. **Network**:
   - Check for failed requests
   - Monitor audio file loading
   - Check API responses

3. **Performance**:
   - Profile audio processing
   - Check for memory leaks
   - Monitor frame rates

4. **Application**:
   - Check localStorage/sessionStorage
   - Monitor IndexedDB usage
   - Check service workers

### React DevTools

1. **Components**:
   - Inspect component props
   - Check component state
   - Monitor re-renders

2. **Profiler**:
   - Profile component performance
   - Identify slow components
   - Check for unnecessary re-renders

### Audio Debugging

```javascript
// Enable audio debugging
if (process.env.NODE_ENV === "development") {
  window.audioDebug = {
    context: audioContext,
    nodes: new Map(),
    log: message => console.log(`[Audio] ${message}`),
    getNodeCount: () => audioContext.destination.numberOfInputs,
  };
}
```

## 📞 Getting Help

### Before Asking for Help

1. **Check this guide** for common solutions
2. **Search existing issues** on GitHub
3. **Check browser console** for errors
4. **Try the solutions** listed above
5. **Gather relevant information**:
   - Browser and version
   - Operating system
   - Node.js version
   - Error messages
   - Steps to reproduce

### Creating a Bug Report

When creating a bug report, include:

1. **Environment**:
   - OS: macOS/Windows/Linux
   - Browser: Chrome/Safari/Firefox
   - Node.js version
   - Package versions

2. **Steps to reproduce**:
   - Clear, numbered steps
   - Expected behavior
   - Actual behavior

3. **Error messages**:
   - Console errors
   - Network errors
   - Build errors

4. **Additional context**:
   - Screenshots
   - Code snippets
   - Log files

### Community Support

- **GitHub Issues**: Bug reports and feature requests
- **Discord**: Real-time chat support (coming soon)
- **Documentation**: Comprehensive guides and API docs

## 🚀 Performance Optimization

### Build Optimization

```bash
# Analyze bundle size
npm run analyze

# Check for duplicate dependencies
npx npm-check-duplicates

# Update dependencies
npm update
```

### Runtime Optimization

1. **Code splitting**:

   ```javascript
   const AudioEditor = lazy(() => import("./AudioEditor"));
   ```

2. **Memoization**:

   ```javascript
   const MemoizedComponent = memo(Component);
   ```

3. **Audio optimization**:
   ```javascript
   // Use appropriate buffer sizes
   const audioContext = new AudioContext({
     sampleRate: 44100,
     latencyHint: "interactive",
   });
   ```

---

**Still having issues?** Create a detailed issue on GitHub with the information above, and we'll help you resolve it! 🎵
