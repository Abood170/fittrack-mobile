# How to Open FitTrack on Your Phone

---

## What You Need

- A phone (Android or iPhone)
- The **Expo Go** app installed on your phone
- Your PC and phone on the **same WiFi network**

---

## Step 1 — Install Expo Go on Your Phone

| Phone | Where to get it |
|---|---|
| Android | Open Google Play Store → search **Expo Go** → Install |
| iPhone | Open App Store → search **Expo Go** → Get |

---

## Step 2 — Open Command Prompt on Your PC

Press `Win + R` on your keyboard → type `cmd` → press Enter

---

## Step 3 — Run This Command

Copy and paste this into Command Prompt, then press Enter:

```
cd "c:\Users\xaboo\OneDrive\Desktop\Projects\Applicatoin" && npx expo start
```

Wait about 10–15 seconds. A **QR code** will appear in the terminal.

---

## Step 4 — Scan the QR Code

- **Android:** Open the **Expo Go** app → tap **Scan QR Code** → point camera at the QR code
- **iPhone:** Open your phone's **Camera app** → point at the QR code → tap the notification that pops up

---

## The App Will Open on Your Phone

That's it. The FitTrack app will load on your phone in a few seconds.

---

## If Something Goes Wrong

| Problem | Fix |
|---|---|
| "Port is in use" error | Close the terminal and open a new one, then run the command again |
| QR code not scanning | Make sure phone and PC are on the same WiFi |
| "SDK mismatch" error | Already fixed — update Expo Go from the app store |
| App not loading | Shake your phone → tap **Reload** |

---

## To Stop the Server

Go back to the Command Prompt window and press `Ctrl + C`
