# Fax-tik Gram

Full-stack, mobile-first social media app blending Instagram Reels + TikTok.

## Stack
- React Native (Expo)
- Firebase Auth, Firestore (real-time), Storage, Cloud Functions

## Quick Start
1. Install Node.js LTS and Expo CLI.
2. Create a Firebase project and enable:
   - Authentication: Email/Password, Google, Phone
   - Firestore
   - Storage
3. Add your Firebase config to `src/services/firebaseConfig.ts`.
4. Create `.env` from `.env.example` and fill keys.
4. Install dependencies:
   - `npm install`
5. Run the app:
   - `npm run start`

## Structure
- `src/screens`: UI screens
- `src/components`: Reusable UI components
- `src/services`: Firebase and data services
- `functions`: Cloud Functions for trending and feed scoring

## Data Model (Firestore)
- `users/{uid}`
- `videos/{videoId}`
- `posts/{postId}`
- `comments/{videoId}/items/{commentId}`
- `notifications/{uid}/items/{notifId}`
- `follows/{uid}/following/{otherUid}`
- `follows/{uid}/followers/{otherUid}`
- `interactions/{uid}/videos/{videoId}`

## Cloud Functions
Deploy from `functions/` to enable:
- Real-time notifications (likes/comments/follows)
- Trending score updates
- Video compression/transcoding + filters (FFmpeg)
