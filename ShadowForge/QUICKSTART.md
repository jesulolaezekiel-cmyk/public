# Quick Start Guide - ShadowForge Racing Game

## 🚀 Getting Started in 30 Seconds

### Option 1: Play Now (No Installation)

1. **Open** `index.html` in your web browser
2. **Click** "Single Player"
3. **Select** a game mode and track
4. **Race!** 🏁

That's it! No installation required.

### Option 2: With Backend (Multiplayer)

#### Prerequisites
- Node.js v14+ installed
- Terminal/Command Prompt

#### Steps

1. **Start Backend Server**
   ```bash
   cd backend
   npm install
   npm start
   ```
   You should see:
   ```
   ✅ Server ready for connections!
   HTTP API running on http://localhost:3000
   WebSocket server running on ws://localhost:3001
   ```

2. **Open Game**
   - Open `index.html` in browser
   - Go to "Multiplayer"
   - Join or create a room

3. **Race with Friends!** 👥

---

## 🎮 First Time Playing?

### Main Menu Options

- **Single Player**: Campaign, Time Attack, or Free Race
- **Multiplayer**: Join online rooms
- **Garage**: Customize your car
- **Leaderboard**: Check best times worldwide
- **Settings**: Audio, graphics, controls

### Basic Controls

| Key | Action |
|-----|--------|
| ↑ / W | Speed Up |
| ↓ / S | Reverse |
| ← / A | Turn Left |
| → / D | Turn Right |
| Space | Drift |
| Shift | Nitro Boost |
| ESC | Pause |

### Pro Tips

1. **Drift** around corners for speed boost
2. **Use Nitro** strategically for overtaking
3. **Customize** your car in the Garage
4. **Watch Leaderboards** to see top times
5. **Try Different Tracks** - each has unique challenges

---

## 📁 Project Structure

```
ShadowForge/
├── index.html          ← Open this to play!
├── css/                ← Game styling
├── js/                 ← Game code
├── assets/             ← Images & sounds (add yours)
├── backend/            ← Server for multiplayer
└── README.md           ← Full documentation
```

---

## 🔧 Customization

### Add Your Own Sounds

1. Place audio files in `assets/sounds/`
2. Edit `js/main.js` to load them
3. Reference in game code

### Add Tracks

1. Create new track in `js/track.js`:
   ```javascript
   class MyTrack extends Track {
       constructor() {
           super('track5', 'My Track', 'Medium');
           this.generateTrack();
       }
       
       generateTrack() {
           // Add waypoints, walls, decorations
       }
   }
   ```

2. Add to `CONFIG.TRACKS` in `js/config.js`

### Modify Game Settings

Edit `js/config.js`:
- Change `MAX_SPEED` for physics
- Adjust `FRICTION` for difficulty
- Modify `DIFFICULTY` levels
- Update `CANVAS_WIDTH/HEIGHT`

---

## 🐛 Troubleshooting

### Game won't load
- Check browser console (F12)
- Ensure all `.js` files are linked in `index.html`
- Try a different browser

### Multiplayer not working
- Backend server must be running
- Check ports 3000 and 3001 are open
- Try `http://localhost:3000/health`

### Low FPS
- Reduce graphics in Settings
- Close other browser tabs
- Check browser extensions

---

## 📊 Debug Commands

Open browser console (F12) and try:

```javascript
// View game info
window.debug.logInfo()

// Show FPS and metrics
window.debug.metrics()

// View leaderboard
window.debug.showLeaderboard()

// Simulate race result
window.debug.simulateRace()
```

---

## 🎯 Next Steps

1. **Play a few races** to get familiar
2. **Try multiplayer** with the backend
3. **Customize** your car setup
4. **Check achievements** as you progress
5. **Share** your best times!

---

## 📚 Need More Help?

- **Full Docs**: Read `README.md`
- **Backend Setup**: See `backend/README.md`
- **Code Comments**: Check `.js` files
- **Support**: support@shadowforge-racing.com

---

## 🏆 Have Fun Racing!

Remember:
- It's not about the destination, it's about the lap times you made along the way 🏁
- Share your best times with friends
- Unlock all achievements
- Become a ShadowForge Legend! ⚡

---

**Happy Racing!** 🚗💨
