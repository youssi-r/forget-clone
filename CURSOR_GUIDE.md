# Cursor + Claude 4 Development Guide

This file contains example prompts you can use in Cursor with Claude 4 to enhance this app.

## Getting Started Prompts

### Understanding the Codebase
```
Explain how this focus timer app works and what each file does
```

```
Show me the data flow from when a user clicks "Start" to when the timer counts down
```

### Quick Wins (Start Here!)

```
Add a minimize button next to the close button that hides the window to the system tray
```

```
Make the window corners rounded and add a subtle shadow for better visual separation
```

```
Add a "Quick Tasks" feature with preset tasks like "Email - 15min", "Deep Work - 45min", "Break - 5min"
```

```
Create a right-click context menu on the window with options: Settings, About, Quit
```

## Feature Development Prompts

### Task Management

```
Create a separate window that opens when I click "Tasks" showing:
- List of all my tasks
- Ability to add/edit/delete tasks
- Drag to reorder tasks
- Click a task to make it active
```

```
Add a task queue system where:
- I can add multiple tasks with durations
- When one task completes, automatically start the next one
- Show "Task 2 of 5" in the UI
```

```
Implement task categories/projects so I can organize tasks like:
- Work
- Personal
- Learning
- Exercise
```

### Time Tracking & Statistics

```
Create a daily summary that shows:
- Total focus time today
- Number of tasks completed
- Average task duration
- Time spent per category
```

```
Add a weekly view showing:
- Focus time each day (bar chart)
- Most productive day
- Completion rate
```

```
Track actual vs estimated time for each task and show:
- Tasks where I overestimate
- Tasks where I underestimate
- Average accuracy percentage
```

### Visual Enhancements

```
Add these color themes that user can switch between:
- Yellow (current)
- Blue calm
- Green focus
- Purple creativity
- Dark mode
```

```
Create smooth animations for:
- Window appearing/disappearing
- Timer starting
- Task completion celebration
- Progress bar movement
```

```
Add confetti or particle effects when a task is completed
```

### Productivity Features

```
Implement Pomodoro technique:
- 25 min work, 5 min break, repeat 4 times
- Then 15 min long break
- Show which pomodoro I'm on (1/4, 2/4, etc)
```

```
Add a "Focus Mode" that:
- Blocks distracting websites
- Mutes notifications
- Shows only current task (hides all controls)
```

```
Create motivational messages that appear:
- When starting a task
- Halfway through
- Upon completion
```

### Settings & Customization

```
Build a settings panel with:
- Default task duration
- Sound on/off
- Always on top on/off
- Theme selection
- Notification preferences
```

```
Add these sound options:
- Different completion sounds (ding, chime, bell)
- Volume control
- Option to play ticking sound
```

```
Let users customize the window size and transparency
```

### Advanced Features

```
Add global keyboard shortcuts that work even when the app is minimized:
- Cmd/Ctrl + Shift + Space: Start/pause timer
- Cmd/Ctrl + Shift + R: Reset timer
- Cmd/Ctrl + Shift + N: New task
```

```
Implement data export to CSV with:
- Date, task name, duration, category
- So users can analyze in Excel/Google Sheets
```

```
Add a "Distraction Log" feature where:
- When I pause the timer, it asks "Why did you stop?"
- Tracks common distractions
- Shows distraction patterns
```

```
Create a "Focus Score" algorithm that:
- Considers tasks completed vs planned
- Factors in how often I pause
- Shows daily/weekly trends
- Gives suggestions for improvement
```

## Debugging & Improvements

```
The timer sometimes doesn't update smoothly. Fix the performance issue.
```

```
When I minimize and restore the window, it loses position. Fix this.
```

```
Add error handling for when localStorage is full or unavailable
```

```
Make the app use less memory/CPU
```

## Testing Prompts

```
Add logging to help debug issues with:
- Timer state changes
- Task saves/loads
- Window position tracking
```

```
Create test cases for:
- Timer countdown accuracy
- Task queue management
- Data persistence
```

## Code Quality

```
Refactor timer.js to use modern JavaScript:
- Convert to ES6 classes
- Use async/await where appropriate
- Add JSDoc comments
```

```
Add TypeScript types for better code safety
```

```
Split timer.js into separate modules:
- TimerController
- TaskManager
- StateManager
- UIRenderer
```

## Platform-Specific

```
Add a Mac menu bar integration so the app can be controlled from the menu bar
```

```
For Windows, add a system tray icon with right-click menu
```

```
Make the app auto-start on system boot (with option to disable)
```

## Integration Prompts

```
Add Todoist integration:
- Pull today's tasks
- Mark as complete when timer finishes
```

```
Connect to Google Calendar to suggest tasks based on events
```

```
Add Slack integration to set status as "Focusing on [task]"
```

## How to Use These Prompts

1. **Copy and paste** any prompt into Cursor's chat
2. **Review the changes** Claude suggests
3. **Accept or modify** the code
4. **Test it** by running `npm start`
5. **Iterate** by asking follow-up questions like:
   - "Make it look better"
   - "Add error handling"
   - "Make this configurable"

## Pro Tips

- Start with simple features and build up
- Ask Claude to explain code you don't understand
- Request incremental changes rather than big rewrites
- Use phrases like "explain this change" or "show me what this does"
- Ask for alternatives: "Give me 3 different ways to implement this"

## Common Follow-up Questions

After any change:
```
Explain what you just changed and why
```

```
Are there any edge cases I should worry about?
```

```
How can I test this feature?
```

```
What would be a good next feature to add?
```

---

Happy coding! Remember: Claude can help you build anything you can imagine. Just ask! 🚀
