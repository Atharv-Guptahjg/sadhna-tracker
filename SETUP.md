# Setup (about 20-30 minutes, once, on your PC)

## A. Firebase (stores your data)
1. Go to https://console.firebase.google.com and sign in with your Google account.
2. Create a project (any name). Google Analytics is not needed. Stay on the free **Spark** plan.
3. Authentication > Get started > Sign-in method > **Google** > Enable > Save.
4. Firestore Database > Create database > choose a location in India (asia-south1) > **production mode**.
5. In Firestore's **Rules** tab, replace everything with the text below, then **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

6. Project settings (gear) > Your apps > Web (`</>`) > register the app.
   Copy the `{ apiKey: ..., appId: ... }` block.
7. Open `firebase-config.js` in Notepad and replace `null` with that block, so it reads
   `window.FIREBASE_CONFIG = { apiKey: "...", ... };`  Save.

## B. GitHub Pages (gives you the web address)
1. Sign in at https://github.com and create a **public** repository, for example `sadhana`.
2. "Add file" > "Upload files": upload all the files from this folder (not the zip itself). Commit.
3. Settings > Pages > Source "Deploy from a branch" > branch `main`, folder `/ (root)` > Save.
4. After a few minutes your address appears: `https://YOURNAME.github.io/sadhana/`

## C. Connect the two
In Firebase: Authentication > Settings > Authorized domains > Add domain > `YOURNAME.github.io`

## D. Use it
- PC: open the address in Chrome, sign in, and use the install icon in the address bar.
- Android: open it in Chrome, sign in, menu > Add to Home screen.
- Use the same Google account on both.
- Moving entries from the Claude version: Settings > download backup there, then restore it here.

## Good to know
- The Firebase config is not a password. The rules in step A5 are what keep your data private.
- Download a backup from Settings every month.
