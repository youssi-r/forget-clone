# 🚀 Quick Start Guide

## What You Just Got

A starter Electron app that mimics forget.work's core features:
- ✅ Always-on-top floating window
- ✅ Yellow progress bar timer
- ✅ Single task focus
- ✅ Draggable interface
- ✅ Task persistence
- ✅ Completion notifications

## Setup in 3 Steps

### 1. Open in Cursor
```bash
# Navigate to the folder
cd forget-clone

# Open in Cursor
cursor .
```

### 2. Install Dependencies
In Cursor's terminal:
```bash
npm install
```

### 3. Run It!
```bash
npm start
```

You should see a yellow floating window appear! 🎉

## First Test Drive

1. **Double-click** "Click to add task"
2. **Type** a task name (e.g., "Write report")
3. **Enter** duration in minutes (e.g., "25")
4. **Click** "Start" or press **Space**
5. **Watch** the timer count down with the yellow progress bar
6. **Drag** the window to your preferred position

## Now Use Claude in Cursor!

Open Cursor's chat (Cmd+L or Ctrl+L) and try:

### Starter Prompts:
```
"Explain how this timer app works"
```

```
"Add a settings button that lets me change the color theme"
```

```
"Create a task list window that opens when I click Tasks"
```

```
"Make the completion notification more celebratory with confetti"
```

### Next Level:
```
"Add Pomodoro mode with automatic 25/5 intervals"
```

```
"Create a statistics view showing my daily productivity"
```

```
"Implement a task queue that auto-advances to the next task"
```

## File Structure

```
forget-clone/
├── main.js              ← Electron app setup
├── index.html           ← UI design
├── timer.js             ← All the logic
├── package.json         ← Dependencies
├── README.md            ← Full documentation
└── CURSOR_GUIDE.md      ← 50+ prompts for Claude!
```

## Tips

1. **Start Small**: Ask Claude for one feature at a time
2. **Test Often**: Run `npm start` after each change
3. **Ask Questions**: "Why did you do it this way?"
4. **Iterate**: "Make it prettier" or "Add error handling"
5. **Explore**: Check out CURSOR_GUIDE.md for tons of ideas!

## Building for Production

When you're ready to share your app:

```bash
# For Mac
npm run build-mac

# For Windows
npm run build-win

# For both
npm run build
```

Find your app in the `dist/` folder!

## Need Help?

Ask Claude in Cursor:
```
"I'm getting an error: [paste error]"
```

```
"How do I add [feature]?"
```

```
"Make this code better"
```

---

**You're all set!** Open this in Cursor and start building with Claude 4. The sky's the limit! ✨
