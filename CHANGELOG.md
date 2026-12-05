# Changelog

## 4.0.0-beta.12

No changes to the app. Published so the newest CrossOver 4 pre-release is again newer than the newest CrossOver 3 release.

## 4.0.0-beta.11

### Bug Fixes

- macOS: CrossOver opens on Intel Macs again. The universal build carried an Apple silicon copy of the input hook where Intel looked first.
- Linux: CrossOver no longer loads the Windows-only foreground reader at startup.

## 4.0.0-beta.10

### Changes

- **Presets and auto profiles are part of Pro.** Without Pro, saved presets are listed and locked. This replaces the beta.9 note about imported presets.
- **New Pro note** on the License pane and the release page.

## 4.0.0-beta.9

### Changes

- **Presets (Pro).** A preset saves every crosshair window: its crosshair, position and display. Apply one from Settings or cycle with Control+Shift+Alt+P. Presets you saved in CrossOver 3 come across and keep working without Pro.
- **Auto profiles (Pro).** A preset can name an app. When that app comes to the front, CrossOver switches to the preset, and switches back when you leave it.
- **Rotation and the second crosshair are free.** They were free in CrossOver 3.
- **Pro is $4.99, once.**

### Bug Fixes

- Windows: the crosshair stays on top instead of falling behind fullscreen games.
- Windows: the installer stops on systems CrossOver 4 can't run (32-bit Windows, or ARM on Windows 10) and leaves CrossOver 3 installed.
- Windows builds are x64 again, not ARM.

## 4.0.0-beta.8

### Changes

- **Settings is reorganized: four panes plus Advanced, nothing removed.** Crosshair, In game, Shortcuts and App hold what most people change, with less-used options under "More". Advanced holds notifications and sounds, command-line flags, app colors and the rest. Every control from beta.7 is still there and keeps its saved value. The Pro badge is blue, About shows CrossOver, and the settings window has a minimum size.
- **Settings opens beside your crosshairs, never over or behind them.** It uses its last spot if that is clear, then a spot beside the main crosshair, then a screen corner or another display. It sits above the crosshairs only while focused.
- **No startup sound.**

### Bug Fixes

- **Escape stayed grabbed in every app after closing Settings** with the close button or by clicking away, so games never saw it. Escape now closes Settings only while Settings has focus, and it keeps working after you lock, hide or rebind while Settings is open.
- **Unhiding the app popped Settings open** even when it was closed.
- **macOS: the crosshair draws over fullscreen apps again.** Ported from v3 #580.
- **Linux: global shortcuts on native Wayland.** CrossOver explains when the session cannot grab a hotkey, and relaunches once on X11 so it can. Settings > Advanced (Linux only, on by default) turns the relaunch off. Ported from v3 #571 / #577.
- **`CROSSOVER_RESET=0` no longer resets settings.** Empty, 0, false, no and off mean off. Ported from v3 #583.

## 4.0.0-beta.7

### Bug Fixes

- **Follow Mouse froze while any mouse button was down.** `uiohook-napi` maps libuiohook event types 4-9 and 11 to named events and has no case for `EVENT_MOUSE_DRAGGED` (10), so `mousemove` went silent for the whole drag. The hook now also listens on the catch-all `input` event and forwards type 10 to the same handler. Ported from v3 #542 / #541.
- **The keyboard Auto-Hide bind ignored "Press to toggle".** Settings has offered the choice since v4 shipped, but the keyboard registration never read it, so picking it did nothing. It now honors the setting and adds a third mode from v3 #573 / #340: press to hide until the next ADS click, for dropping into first-person without holding a key. Press mode is offered for keyboard binds only; a bind switched to the mouse falls back to hold.
- **Show App could not bring back a crosshair when none was usable.** Completes the beta.5 tray crash (`TypeError: Object has been destroyed` at `tray.ts:37`): beta.5's reset wiped `windows.crosshairWindows`, so closing the crosshair later left `mainWindow` pointing at a destroyed window. beta.6 removed that line and guarded destroyed windows; Show App now also repoints a stale `mainWindow` at a live crosshair, or creates one, the way the Dock icon does. Previously it left the lock on with no crosshair on screen.

## 4.0.0-beta.6

### Bug Fixes

- **Toggle Reticle would not stay bound.** The keybind shipped in beta.5, and electron-store only applies defaults when the whole `keybinds` key is absent, so no store upgraded from beta.4 had the property. `setKeybind` validated the action against the keys the store already had and dropped every write. Any action added after an install was created was affected; the store is now backfilled from the defaults.
- **Reset confirmation opened behind other apps**, from the tray and from Settings > Advanced. The dialog now brings CrossOver to the front and attaches itself to the settings window when that window is up. Same for the update prompt.
- **Reset re-centers the crosshair** on the display it is currently on. Reset also behaves the same from all three entry points now: the tray and Settings > Advanced used to skip the sound, the image rescan and the transient state.
- **Center Crosshair moved the settings window.** Global shortcuts act on crosshair windows only. The same audit fixed the move and display shortcuts doing nothing while the crosshair was locked, Focus Next Window cycling through Settings, and the crosshair's own center and close buttons acting on whichever window shared a numeric id.
- **Show App left a locked crosshair stuck.** Show App, a second launch and the Settings shortcut now unlock and unhide the app before showing Settings. A locked app refused to open Settings, so all three did nothing at all.
- **Auto-Hide left the reticle on screen.** Auto-Hide (ADS) hid the crosshair image only; the reticle is a sibling element and stayed at full opacity, and the secondary crosshair overrode the hide outright. It now hides the whole overlay in hold, toggle and invert modes, and the reticle returns to its own Toggle Reticle state on reveal.
- **About page was still the template's.** Rebranded from "Electron-Hotplate", with the hardcoded star count and date dropped and the card pointing at lacymorrow/crossover. Window title, package keywords and the Snap store description too.

## 4.0.0-alpha.2

### Bug Fixes

- **Event listener leak in savePosition** — `removeWindowMovedListeners()` created new arrow functions instead of using stored references, so `moved` listeners were never actually removed and accumulated on every lock/unlock cycle. Fixed by storing listener references in a `Map`.
- **IOHook listener accumulation** — `startIOHook()` registered mouse/keyboard listeners that stacked up when called repeatedly on settings changes. Added cleanup of all listeners before re-registering and a running state guard to prevent double-start.
- **Auto-update listener accumulation** — `autoUpdater.on()` was called every time `update()` ran without removing previous listeners, causing duplicate notifications. Fixed with a `listenersRegistered` guard and single polling interval.
- **Keyboard shortcut registration failure** — `globalShortcut.unregisterAll()` was called before building the new shortcut list. If `register()` threw mid-way, all shortcuts were lost. Fixed by collecting shortcuts first, then swapping atomically with per-shortcut try-catch.
- **Window `moved`/`resize` listener leak** — Listeners registered in `createWindow()` were never removed when the window closed. Fixed by storing references and removing them in the `close` handler.
- **Duplicate close handlers on crosshair windows** — Both `createWindow()` and `createCrosshairWindow()` registered `close`/`closed` handlers for the same window, causing potential race conditions accessing deleted state. Consolidated into a single handler.
- **IPC listener cleanup leak in renderer** — `removeAllListeners()` was used instead of the unsubscribe functions returned by `ipcRenderer.on()`. Fixed by storing and calling unsubscribe functions.
- **Stale `settings.allowSounds` closure** — The PLAY_SOUND listener captured `settings.allowSounds` at effect registration time, so toggling sounds had no effect until remount. Fixed by fetching latest settings via IPC when a sound plays.
- **Window position `0` treated as falsy** — `state?.x` evaluated to false for windows at x=0 or y=0, preventing position restore. Changed to `state?.x != null`.
- **Off-screen window restore** — Saved window positions were restored without checking if the target display still exists (e.g., monitor unplugged). Added `safeSetBounds()` validation in `ready-to-show`.
- **IPC sent to destroyed windows** — `synchronizeApp()` and `setActionStateKey()` sent IPC messages to all windows without checking if they were destroyed, causing errors during window close. Added `!win.isDestroyed()` guards.
- **`setProgressBar` on destroyed window** — Auto-update progress bar was set via optional chaining which doesn't check `isDestroyed()`. Added explicit destruction checks.

### Settings Reorganization

- Reorder tabs: Crosshair (default) > Bindings > Appearance > App > Notifications > Keyboard > Advanced > About
- Rename tabs: "General" → "App", "Actions" → "Bindings"
- Improve labels: "Allow start locked" → "Resume locked on launch", "Close settings on blur" → "Auto-hide settings window", "Enable telemetry" → "Anonymous usage analytics", "Hide on Action" → "Auto-Hide", "Resize on ADS" → "ADS Zoom", "Enable Secondary Action" → "Secondary Crosshair"
- Fix reticle description incorrectly saying "crosshair"

### Security

- Sanitize SVG content before inline rendering — strip `<script>` tags, inline event handlers (`onload`, `onerror`, etc.), and `javascript:` URIs from user-provided SVG crosshair files before injecting via `dangerouslySetInnerHTML`.

## 4.0.0-alpha.1

### Features

- **Electron 40 upgrade** — Bump from Electron 12.2.3 to ^40.0.0 with electron-builder ^25.0.0
- **Replace iohook with uiohook-napi** — iohook is unmaintained; rewrite to use uiohook-napi 1.5.4 with manual keydown/keyup event tracking
- **Dev mode compatibility** — Switch from ts-node to tsx for Node 22 ESM compatibility
- **Hide on mouse button** — Configurable button + toggle/hold mode, hides crosshair via opacity
- **Hide on keypress** — Hold-to-hide with configurable key bind
- **ADS resize** — Configurable button + toggle/hold, changes crosshair scale when aiming down sights
- **Inline SVG rendering** — Fill/stroke/width customization for SVG crosshairs
- **Crosshair gallery chooser** — Browse and select crosshairs, drag-and-drop custom images
- **Secondary crosshair** — Full settings tab with renderer swap for secondary crosshair
- **Enriched tray menu** — More actions accessible from system tray
- **macOS accessibility flow** — Guided dialog for requesting accessibility permissions (required for uiohook)
- **App size modes** — Normal, resizable, and fullscreen crosshair window modes
- **Crash report dialog** — Renderer process crash detection and user notification
- **Single-instance lock** — `app.requestSingleInstanceLock()` focuses existing window instead of launching duplicate
- **Settings blur-to-close** — Optional auto-hide when settings window loses focus

### Tests

- **E2E test suite** — Playwright tests ported from CrossOver: launch, crosshair rendering, button interactions, settings window, keyboard IPC

### Infrastructure

- Add `.nvmrc` pinning Node 22
- Fix `devEngines` format for npm 11
- Fix electron-rebuild script fallback to `@electron/rebuild`
- Set `contextIsolation: true`, `nodeIntegration: false` explicitly
- Suppress EPIPE errors on electron-log console transport during shutdown

## 4.0.0

Rebuild from scratch using Electron and React. Complete rewrite of the original CrossOver app on top of the electron-bones boilerplate.
