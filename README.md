# Focus Timer - Forget.work Clone

A minimal, always-on-top focus timer inspired by forget.work, built with Electron for Mac and Windows.

## Features

✨ **Current Features:**
- Always-on-top floating window
- Yellow progress bar for visual time tracking
- Draggable window (stays where you put it)
- Single task focus
- Space bar to start/pause
- Visual and audio completion notifications
- Frameless, minimal design
- Saves your current task

## Installation & Running

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Development
```bash
npm start
```

### 3. Build for Production
```bash
# Build for Mac
npm run build-mac

# Build for Windows
npm run build-win

# Build for both
npm run build
```

## Usage

1. **Add a Task**: Double-click on "Click to add task"
2. **Set Duration**: Enter task name and duration in minutes
3. **Start Timer**: Click "Start" or press Space bar
4. **Drag to Position**: Drag the window anywhere on your screen
5. **Stay Focused**: The timer stays on top of all windows

## Keyboard Shortcuts

- `Space` - Start/Pause timer
- Double-click task name - Edit task

## Using with Cursor & Claude

This is a starter template designed to be enhanced with Cursor and Claude 4. Here are some features you can ask Claude to add:

### Easy Additions:
```
"Add a task list that I can manage"
"Make the window resizable"
"Add different color themes"
"Add a settings panel"
"Save multiple tasks and auto-advance to the next one"
```

### Medium Additions:
```
"Add daily/weekly statistics showing completed tasks"
"Create a task history with time tracking"
"Add categories/tags for tasks"
"Implement Pomodoro mode with automatic breaks"
"Add desktop notifications"
```

### Advanced Additions:
```
"Add calendar integration to pull in tasks"
"Create a mobile companion app"
"Add team features for shared focus sessions"
"Implement data sync across devices"
"Add AI suggestions for task duration based on past performance"
```

## Project Structure

```
forget-clone/
├── main.js           # Electron main process
├── index.html        # UI layout
├── timer.js          # Timer logic & state management
├── package.json      # Dependencies & build config
└── README.md         # This file
```

## Tips for Cursor/Claude Development

1. **Ask for specific features**: "Add a button to open a task list in a separate window"
2. **Request explanations**: "Explain how the timer state is saved"
3. **Iterate quickly**: "Make the progress bar animate smoothly"
4. **Fix bugs**: "The timer doesn't pause correctly when I click pause"

## Customization Ideas

- Change the yellow color scheme
- Add different timer presets (5, 10, 25, 45 minutes)
- Implement different notification sounds
- Add a mini mode (even smaller window)
- Create themes (light/dark mode)
- Add custom fonts
- Implement drag-to-resize corners
- Add a system tray icon
- Create global hotkeys

## Technical Notes

- Built with Electron (works on Mac & Windows)
- No external dependencies for UI (vanilla JS)
- LocalStorage for persistence
- AlwaysOnTop window flag for floating behavior
- Frameless window with custom styling

## License

MIT - Do whatever you want with this!

---

**Built to be enhanced with Cursor + Claude 4** 🚀
