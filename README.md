# VYRO starter (zero-budget prototype)

This is the first front-end prototype for VYRO. It includes:
- Mobile-first white/blue social UI
- Feed with sample posts
- Create a text post (saved in this browser's localStorage)
- Discover sample creators and Follow/Unfollow (local only)
- Chat screen with local demo messages
- Stories, profile, notifications placeholders
- PWA manifest and service worker

## Important limitations
This is **not yet a real multi-user social network**. No account login, Google sign-in, phone OTP, cloud database, real photo/video upload, remote chat, push notifications, moderation, or production security is connected. Demo posts, follows, and chats stay on the same browser/device and can be cleared with browser data.

## Preview
Open `index.html` in a browser or deploy this folder to a static HTTPS host. For iPhone, open the hosted URL in Safari → Share → Add to Home Screen. For Android, open in Chrome → menu → Install app / Add to Home screen.

## Next development milestones
1. Connect Firebase Authentication (Google + email/password; phone OTP requires SMS quota/billing considerations and test numbers for development).
2. Add Firestore users, posts, follows, likes, comments.
3. Add Storage uploads and safety limits.
4. Add real-time chat, block/report, privacy controls and moderation.
5. Test and package Android build using a cloud build service or Android development environment.

Never put Firebase service-account secrets or private API keys in client code.
