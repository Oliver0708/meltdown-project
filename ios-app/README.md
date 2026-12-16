# PROJECT MELTDOWN for iPhone and iPad

Two ways to play on iPhone or iPad.

## 1. Home Screen app (works today, free)
Open the game site in Safari, tap Share, then **Add to Home Screen**.
It opens fullscreen from its own icon, without the Safari bar, and pages you have opened keep working offline.

## 2. App Store / TestFlight app (this folder)
A Capacitor wrapper: the same game files run inside a native app.
Needs a Mac with Xcode and an Apple Developer Program membership to install it on devices or ship it.

```
cd ios-app
npm install
npm run sync      # copies the game into the app (www -> ios/App/App/public)
npm run open      # opens the Xcode project
```

In Xcode: pick your team under Signing & Capabilities, then Run on a device, or Product > Archive to upload to TestFlight.
Run `npm run sync` again whenever the game changes.

Notes
- App id: io.github.oliver0708.meltdown (change in capacitor.config.json before the first upload if you want another).
- The app icon is the 512 px game icon scaled up to 1024 px; a sharper 1024 px original is better for the store.
- Capacitor 8 is used because it runs on Node 22; Capacitor 9 needs Node 24.
