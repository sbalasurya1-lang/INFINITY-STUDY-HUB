# Turn on "Continue with Google" (about 5 minutes, free)

The button is already in the app. Google needs three switches in your own Firebase project.

1. Open https://console.firebase.google.com and sign in with your Google account.
2. Click **Add project** (or open your existing one). Name it, then continue.
3. In the left menu open **Build, then Authentication, then Get started**.
4. Open the **Sign-in method** tab, click **Google**, switch it **On**, choose a support email, **Save**.
5. Open **Settings, then Authorized domains**, click **Add domain** and add your website address without https, for example `infinity-study-hub.onrender.com`. (`localhost` is already there for testing.)
6. Click the gear icon, **Project settings**, scroll to **Your apps**, add a **Web app** (the `</>` icon) and copy its settings.
7. In Render open your service, **Environment**, and add these (copy the values from step 6):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
8. Press **Manual Deploy, Deploy latest commit**. These values are baked in while the site is built, so a new deploy is needed.

If the button shows "not approved for Google sign-in", step 5 is missing. If it says "not switched on", step 4 is missing.
