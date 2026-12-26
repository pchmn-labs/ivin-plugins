# simulator

Shows iOS simulators and Android emulators in a view beside the chat (or a dialog), and controls them: tap, swipe, type, rotate, take a screenshot, start and shut down a device. The **Simulator** button of a session, or the command **Open simulator**, opens it.

Needs Node.js 20 or newer and npm, and for iOS a Mac with Xcode, for Android the SDK's `emulator` and `adb` (found in `ANDROID_HOME` or the SDK's default folder) with a virtual device created in Android Studio.

## How it works

The view is a `WebPage` on [Expo Device Hub](https://github.com/expo/expo-device-hub), a local server that streams the devices' screens and sends them the input. The devices belong to the machine, not to the session: every session shows the same ones, and other tools see them too.

- **Install** (`src/installHub.ts`): the first opening runs `npm ci --ignore-scripts` in `ctx.dataDir/hub`, from `src/hub-lock.json`. It is not a dependency of the plugin because ivin refuses dependencies with a native module, which the hub has. To move to another version, write a new `hub-lock.json` with `npm install --package-lock-only`; the plugin installs again when that file changes. The hub itself downloads `scrcpy-server` the first time it streams an Android device.
- **Run** (`src/hub.ts`): one hub for every view, started by `simulator.open` and stopped 30 s after the last view closes, or with ivin. Shutting the hub down leaves the devices running. It is started with `spawn` from Node, not `ctx.exec`, which waits for a program to end.
- **Access**: the hub listens on `127.0.0.1` only and asks for a token made at each start.
- **Video**: H.264 for both platforms, and scrcpy as the Android source, so ffmpeg is not needed.

The page says "Server disconnected" when the hub sends nothing for 6 s, which happens on a busy machine; it connects again by itself.
