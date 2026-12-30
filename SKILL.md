---
name: international-ai-conference-sprint-dashboard
description: An AI-agent skill for understanding, operating, maintaining, and extending the International AI Conference Sprint Dashboard. Use when users want to manage conference sprint milestones, paper submission and speaker track activities, reminders, sprint notes, workspace settings, exports, or modify and troubleshoot the React application.
summary: Manage and extend an interactive International AI Conference sprint management dashboard with milestone tracking, reminders, team-room workspaces, notes and exports.
version: "1.0.0"
tags:
  - project-management
  - sprint-management
  - conference-management
  - react
  - typescript
  - dashboard
keywords:
  - international AI conference
  - sprint dashboard
  - milestone tracking
  - paper submission
  - speaker management
  - sprint reminders
  - team collaboration
  - calendar export
  - project tracking
use_cases:
  - Review and manage conference sprint milestones.
  - Track paper submission and speaker track activities.
  - Add, update, complete and filter sprint tasks.
  - Schedule reminders and manage sprint notes.
  - Configure Solo and Team Room workspaces.
  - Export sprint calendars and project backups.
  - Troubleshoot and extend the React dashboard.
---

# International AI Conference – Sprint Management Dashboard

## 1. Project Overview

**Project Name:** International AI Conference Sprint Dashboard

**Repository:** https://github.com/tdkishorekumar786/International-AI-Conference

**Purpose:**

An interactive sprint command centre designed to coordinate and monitor the activities involved in preparing for an International AI Conference.

The application provides a centralised interface to manage milestones, track paper submission activities, coordinate speaker track leadership, schedule reminders, record operational notes and monitor sprint progress.

The configured conference milestone date in the project metadata is December 20, 2026.

## 2. Technology Stack

- Frontend: React 19
- Programming Language: TypeScript
- Build Tool: Vite
- Styling: Tailwind CSS 4
- Icons: Lucide React
- Animation: Motion
- AI SDK dependency: Google GenAI SDK
- Runtime: Node.js
- Local persistence: Browser LocalStorage
- Cross-tab synchronisation: BroadcastChannel
- Export formats: ICS, JSON, Markdown and ZIP

Important: The presence of an AI SDK dependency does not establish that every dashboard feature uses an AI model. Inspect actual implementation before describing or extending AI functionality.

## 3. Core Features

### 3.1 Sprint Overview

- Display conference sprint progress.
- View countdown information.
- Monitor important milestones.
- Filter activities by phase and track.

### 3.2 Milestone Management

- Create new milestones.
- Edit existing milestones.
- Mark tasks as completed.
- Delete milestones.
- Filter milestones by track, phase and assignee.
- Record completion details.

### 3.3 Conference Tracks

Support the two primary project tracks:

1. Paper Submission.
2. Speaker Track Leadership.

Preserve existing track definitions when modifying the application.

### 3.4 Reminder Management

- Create scheduled reminders.
- Enable or disable reminders.
- Delete reminders.
- Configure daily repeating reminders.
- Trigger in-app notifications.
- Support browser desktop notifications.
- Play alert sounds.

### 3.5 Sprint Notes

- Add operational notes.
- Associate notes with user profiles.
- Record creation timestamps.
- Delete existing notes.

### 3.6 Workspace Management

Support two workspace modes:

**Solo Mode**
- Individual sprint workspace.
- Independent task, reminder and notes storage.

**Team Room Mode**
- Join a workspace using a room code.
- Share a room invitation URL.
- Synchronise workspace updates across browser tabs using BroadcastChannel.

Important: Room synchronisation is browser-based. Do not describe it as persistent server-side collaboration or cross-device synchronisation unless that functionality is implemented.

### 3.7 Lock Screen Studio

- Provide a dedicated lock-screen workspace.
- Display relevant sprint information.
- Use existing milestone data.

### 3.8 Export and Backup

Support:

- Calendar export in ICS format.
- Project ZIP bundle export.
- JSON data backup.
- Markdown sprint report.

Preserve existing export behaviour when making changes.

## 4. Project Architecture

Main application entry point:

`src/main.tsx`

Main application:

`src/App.tsx`

Important folders:

- `src/components/` – Dashboard UI components.
- `src/data/` – Default sprint data.
- `src/types/` – TypeScript interfaces and application types.
- `src/utils/` – Audio alerts and export utilities.
- `src/index.css` – Application styling.
- `public/` – Static public assets.

Important components:

- CountdownBanner
- MilestoneTracker
- RemindersPanel
- SprintNotesPanel
- LockScreenStudio
- WorkspaceModals

## 5. AI Agent Instructions

When working with this repository, follow these instructions.

### Step 1: Understand the Project

1. Read the project configuration.
2. Inspect the source folder structure.
3. Read `src/App.tsx`.
4. Review the relevant components.
5. Understand data models and default sprint data.
6. Identify the existing implementation before proposing modifications.

### Step 2: Understand User Requests

Classify the requested work into:

- Sprint and milestone management.
- Conference track management.
- Reminder functionality.
- Notes and profile management.
- Workspace synchronisation.
- Data export and backup.
- UI and UX enhancements.
- Bug fixes and technical improvements.

### Step 3: Implement Changes

- Follow existing React component patterns.
- Use TypeScript types consistently.
- Reuse existing utilities.
- Keep components modular.
- Preserve responsive layouts.
- Maintain accessibility.
- Avoid unnecessary dependencies.
- Preserve existing functionality.

### Step 4: Manage Data Safely

- Preserve existing LocalStorage keys and data structures unless migration is required.
- Maintain compatibility with existing saved workspace data.
- Avoid overwriting user data.
- Validate user-provided inputs.
- Handle invalid or unavailable browser storage gracefully.

### Step 5: Test and Validate

Run the available project checks:

```bash
npm install
npm run lint
npm run build
npm run dev
```

Verify:

- Dashboard rendering.
- Milestone creation and completion.
- Task filtering.
- Reminder scheduling.
- Notes management.
- Solo and Team Room modes.
- Browser-tab synchronisation.
- Calendar export.
- ZIP backup.
- Responsive layouts.

Report test results accurately. Do not claim tests passed unless they were executed successfully.

## 6. Configuration

Review the following files before modifying application configuration:

- `package.json`
- `vite.config.ts`
- `tsconfig.json`
- `.env.example`

Environment variables documented in `.env.example`:

- `GEMINI_API_KEY` – Google Gemini API configuration.
- `APP_URL` – Hosted application URL.

Never expose API keys or other credentials in source code, logs or documentation.

Do not commit `.env` files containing actual secrets.

## 7. Security Guidelines

- Protect API keys and environment secrets.
- Never expose private user information.
- Validate all user inputs.
- Avoid destructive changes without explicit approval.
- Do not introduce insecure external integrations.
- Preserve existing application data.
- Follow secure development practices.

## 8. Extension Opportunities

When requested, the AI agent may help extend the application with:

- Persistent backend database integration.
- Secure multi-user collaboration.
- Role-based access control.
- AI-assisted sprint planning.
- Automated milestone recommendations.
- Advanced conference analytics.
- Reporting dashboards.
- Integration with calendar and project-management platforms.

These are potential enhancements, not claims about currently implemented functionality.

## 9. Expected Agent Output

For every development request, provide:

1. Understanding of the requested change.
2. Relevant files and components.
3. Implementation details.
4. Modified source code.
5. Build and validation results.
6. Any limitations or outstanding issues.

## 10. Operating Principle

Treat the International AI Conference Sprint Dashboard as an existing application that must be maintained and enhanced without disrupting its working functionality.

Prioritise correctness, maintainability, usability, data integrity and reliable sprint management.