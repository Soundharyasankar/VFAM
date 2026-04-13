# Product-1 Mobile App

## Project Overview
This is a React Native + TypeScript application for managing educational sessions, notes, and quick revision features. It includes session scheduling, live sessions, Q&A functionality, and note-taking capabilities.

## Folder Structure
- `/src/components` - Reusable UI components (SessionCard, NoteCard, etc.)
- `/src/hooks` - Custom hooks for logic (useSessions, useNotes, etc.)
- `/src/services` - External services (supabaseClient for database)
- `/src/types` - TypeScript type definitions (Session, SessionsStackParamList)
- `/src/screens` - Screen components organized by feature (Sessions/, Home/, etc.)
- `/src/navigation` - Navigation configuration
- `/src/api` - API functions for notes and data fetching
- `/src/utils` - Utility functions

## Session Logic Location
- Session types: `/src/types/sessions.ts`
- Session hooks: `/src/hooks/Sessions/useSessions.ts`
- Session screens: `/src/screens/Sessions/` (SessionsScreen.tsx, LiveSessionScreen.tsx, etc.)
- Session components: `/src/components/Sessions/SessionCard.tsx`
- Session navigation: `/src/navigation/SessionsTabNavigator.tsx`

## How to Run the Project
1. Install dependencies: `npm install`
2. Start Metro: `npm start`
3. Run on Android: `npm run android`
4. Run on iOS: `npm run ios`

## Required Packages
- React Native
- TypeScript
- Supabase (for backend)
- React Navigation
- NativeWind (for styling)
- Various React Native libraries (vector icons, async storage, etc.)