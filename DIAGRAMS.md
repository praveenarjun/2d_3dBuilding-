# Visify Project Diagrams

## User Flow Diagram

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

## System Architecture Diagram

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

## Component Interaction Diagram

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
