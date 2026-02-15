# Visify - AI-Powered Floor Plan Visualizer

Transform 2D floor plans into photorealistic 3D renders using AI (Claude + Gemini) with permanent hosting via Puter.js.

## 🚀 Features

- **AI-Powered Transformation**: Upload 2D floor plans and get photorealistic 3D renders
- **Dual AI Models**: 
  - Claude 3.5 Sonnet for floor plan analysis
  - Gemini 1.5 Pro for render generation
- **Permanent Storage**: All files and metadata stored via Puter.js
- **User Authentication**: Secure sign-in with Puter.js auth
- **Project Gallery**: View all your past renders
- **Real-time Progress**: Track AI processing in real-time
- **Export & Share**: Download renders and share projects

## 📋 Prerequisites

Before you begin, you'll need API keys for:

1. **Anthropic Claude**: Get from [https://console.anthropic.com/](https://console.anthropic.com/)
2. **Google Gemini**: Get from [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)
3. **Puter.js** (optional): Get from [https://puter.com/](https://puter.com/)

## 🛠️ Installation

1. **Clone the repository** (if applicable):
   ```bash
   cd /Users/praveenchalla/Downloads/designer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file** and add your API keys:
   ```bash
   ANTHROPIC_API_KEY=your-claude-api-key-here
   GOOGLE_AI_API_KEY=your-gemini-api-key-here
   VITE_APP_NAME=Visify
   VITE_MAX_FILE_SIZE=10485760
   ```

## 🏃 Running the App

### Development Mode

```bash
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173)

### Production Build

```bash
npm run build
npm run start
```

### Docker Deployment

```bash
docker build -t visify .
docker run -p 3000:3000 --env-file .env visify
```

## 📖 How to Use

1. **Sign In**: Click "Login" in the navbar to authenticate with Puter.js
2. **Upload Floor Plan**: Drag and drop a 2D floor plan (PNG/JPG, max 10MB)
3. **AI Processing**: Watch as AI analyzes and generates your 3D render
4. **View Results**: See your render in the visualizer with analysis details
5. **Manage Projects**: Access all your renders in the Projects gallery

## 🏗️ Project Structure

```
designer/
├── app/
│   ├── contexts/
│   │   └── AuthContext.tsx          # Authentication state management
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── claude.ts             # Claude AI client
│   │   │   ├── gemini.ts             # Gemini AI client
│   │   │   └── orchestrator.ts       # AI pipeline orchestration
│   │   ├── puter.ts                  # Puter.js utilities
│   │   └── storage.ts                # Project storage management
│   ├── routes/
│   │   ├── home.tsx                  # Landing page with upload
│   │   ├── projects.tsx              # Projects gallery
│   │   └── visualizer.$projectId.tsx # Render viewer
│   ├── store/
│   │   └── projectStore.ts           # Zustand state management
│   └── types/
│       └── index.ts                  # TypeScript definitions
├── components/
│   ├── FileUpload.tsx                # Drag-and-drop upload
│   ├── Navbar.tsx                    # Navigation with auth
│   └── UI/
│       └── button.tsx                # Reusable button component
└── public/                           # Static assets
```

## 🔑 Key Technologies

- **Frontend**: React 19, TypeScript, TailwindCSS
- **Routing**: React Router 7 with SSR
- **State Management**: Zustand
- **AI Models**: Claude 3.5 Sonnet, Gemini 1.5 Pro
- **Storage & Auth**: Puter.js
- **Build Tool**: Vite
- **Deployment**: Docker

## 💰 Cost Considerations

Each floor plan conversion costs approximately **$0.15-0.45** in AI API fees:
- Claude analysis: ~$0.05-0.15
- Gemini rendering: ~$0.10-0.30

Consider implementing usage limits or paid tiers for production use.

## 🐛 Troubleshooting

### Puter.js not loading
- Check that the script tag is in `app/root.tsx`
- Open browser console and verify `window.puter` exists

### AI API errors
- Verify API keys are correct in `.env`
- Check API key permissions and quotas
- Ensure you're using the correct model names

### Upload fails
- Check file size (max 10MB)
- Verify file format (PNG, JPG only)
- Ensure user is authenticated

### TypeScript errors
```bash
npm run typecheck
```

## 📝 Development Notes

### Current Limitations

1. **Image Generation**: Gemini 1.5 Pro doesn't generate images directly. The current implementation generates detailed descriptions. For actual 3D renders, you would need to:
   - Integrate with an image generation API (DALL-E, Midjourney, Stable Diffusion)
   - Use a 3D rendering engine (Three.js, Babylon.js)
   - Implement a custom rendering pipeline

2. **File Storage**: Files are stored in Puter.js. For production, consider:
   - CDN integration for faster delivery
   - Image optimization and compression
   - Backup strategy

3. **Error Handling**: Basic error handling is implemented. Consider adding:
   - Retry logic with exponential backoff
   - Better error messages
   - Sentry or similar error tracking

### Future Enhancements

- [ ] Customizable render settings (style, lighting, quality)
- [ ] Multiple render angles
- [ ] 3D model export (OBJ, FBX)
- [ ] Collaboration features
- [ ] Payment integration (Stripe)
- [ ] Admin dashboard
- [ ] Analytics tracking
- [ ] Email notifications

## 📄 License

This project is for demonstration purposes. Ensure you comply with the terms of service for all AI APIs used.

## 🤝 Contributing

This is a personal project. Feel free to fork and modify for your own use.

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review API documentation:
   - [Claude API Docs](https://docs.anthropic.com/)
   - [Gemini API Docs](https://ai.google.dev/docs)
   - [Puter.js Docs](https://docs.puter.com/)

---

## 📊 System Diagrams

### User Flow Diagram

```mermaid
graph TD
    A[Start] --> B{User Authenticated?}
    B -- No --> C[Sign In with Puter.js]
    C --> B
    B -- Yes --> D[Upload Floor Plan (Drag & Drop)]
    D --> E[AI Processing (Claude + Gemini)]
    E --> F[View 3D Render Result]
    F --> G[Save/Share Project]
    G --> H[View in Projects Gallery]
```

### System Architecture Diagram

```mermaid
graph TD
    subgraph Frontend [React App]
        UI[User Interface]
        Auth[Auth Context]
        Store[Project Store (Zustand)]
        Orchestrator[AI Orchestrator]
    end

    subgraph Backend_Services [External Services]
        Puter[Puter.js (Storage & Auth)]
        Claude[Claude AI API (Analysis)]
        Gemini[Gemini AI API (Rendering)]
    end

    UI --> Auth
    UI --> Store
    Store --> Orchestrator

    Auth --> Puter
    Orchestrator --> Puter
    Orchestrator --> Claude
    Orchestrator --> Gemini

    Puter --> FS[File System Storage]
    Puter --> KV[Key-Value Store]
```

### Component Interaction Diagram

```mermaid
sequenceDiagram
    participant User
    participant UI as Frontend UI
    participant Orch as AI Orchestrator
    participant Puter as Puter.js
    participant Claude as Claude AI
    participant Gemini as Gemini AI

    User->>UI: Upload Floor Plan
    UI->>Puter: Upload File (createMissingParents: true)
    Puter-->>UI: File Path
    UI->>Orch: Start Processing
    Orch->>Puter: Create Project Record
    Orch->>Claude: Analyze Floor Plan Image
    Claude-->>Orch: Analysis JSON (Rooms, Dimensions)
    Orch->>Puter: Save Analysis
    Orch->>Gemini: Generate 3D Render Description
    Gemini-->>Orch: Render Description/Image
    Orch->>Puter: Save Result
    Orch-->>UI: Processing Complete
    UI-->>User: Display 3D Render
```

Built with ❤️ using React, TypeScript, Claude AI, Gemini, and Puter.js
