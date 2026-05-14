# ShadowForge Racing Game 🚗⚡

A browser-based multiplayer racing game built with vanilla JavaScript and HTML5 Canvas.

## Features ✨

- **Single Player Racing**: Campaign mode, Time Attack, and Free Race
- **Multiplayer Support**: Real-time multiplayer racing (WebSocket-based)
- **Car Customization**: Choose from different car types and customize colors/upgrades
- **Multiple Tracks**: 4 unique tracks with varying difficulties
- **Physics Engine**: Realistic car dynamics with acceleration, drift, and nitro boost
- **Leaderboards**: Global and personal best time tracking
- **Achievements**: Unlock achievements and progress through ranks
- **Performance Stats**: Track wins, podiums, and personal records

## Project Structure

```
ShadowForge/
├── index.html                 # Main HTML file
├── css/
│   ├── style.css             # Main styles
│   └── ui.css                # UI component styles
├── js/
│   ├── config.js             # Game configuration
│   ├── utils.js              # Utility functions and classes
│   ├── physics.js            # Physics engine
│   ├── car.js                # Car class and mechanics
│   ├── track.js              # Track system
│   ├── gameEngine.js         # Main game engine and loop
│   ├── ui.js                 # UI management
│   ├── multiplayer.js        # Multiplayer system
│   ├── leaderboard.js        # Leaderboard and achievements
│   └── main.js               # Entry point
├── assets/
│   ├── images/               # Game images and sprites
│   └── sounds/               # Game audio files
├── backend/                  # Node.js backend (optional)
│   ├── server.js
│   ├── package.json
│   └── routes/
└── README.md
```

## Getting Started

### Quick Start

1. **Open in Browser**: Simply open `index.html` in a modern web browser
2. **No Installation Required**: The game runs entirely in the browser

### Browser Requirements

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Game Controls

### Keyboard (Default)

| Key | Action |
|-----|--------|
| ↑ Arrow / W | Accelerate |
| ↓ Arrow / S | Reverse |
| ← Arrow / A | Turn Left |
| → Arrow / D | Turn Right |
| Space | Drift |
| Shift | Nitro Boost |
| ESC | Pause |

### Alternative Controls (WASD)

Available in Settings menu

## Game Modes

### Single Player
- **Campaign**: Progressive difficulty through multiple races
- **Time Attack**: Beat your best lap time
- **Free Race**: Practice on any track without competition

### Multiplayer
- **Race Lobbies**: Join or create rooms with friends
- **Real-time Competition**: Compete against up to 8 players
- **Chat System**: Communicate with other racers
- **Room Options**: Customize track, laps, and difficulty

## Car Types

| Type | Top Speed | Acceleration | Handling | Best For |
|------|-----------|--------------|----------|----------|
| Sport | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | Balanced racing |
| Formula | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Speed demons |
| SUV | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | Off-road comfort |
| Truck | ⭐⭐ | ⭐⭐ | ⭐ | Power and durability |

## Tracks

1. **City Streets** (Medium) - Urban circuit with tight corners
2. **Mountain Pass** (Hard) - Winding mountain road with hairpins
3. **Desert Highway** (Easy) - Long straights and wide turns
4. **Coastal Route** (Medium) - Scenic seaside racing

## Customization

### Car Garage
- Select car model
- Choose custom color
- Unlock performance upgrades:
  - Engine Boost
  - Turbocharger
  - Suspension Upgrade
  - Nitrous System

### Settings
- Audio volume control
- Graphics options
- Difficulty selection (Easy, Medium, Hard)
- Control scheme preferences

## Progression System

### Ranks
1. Rookie - Starting rank
2. Driver - 100+ score
3. Pro - 300+ score
4. Expert - 600+ score
5. Elite - 1000+ score
6. Legend - 1500+ score

### Achievements
- First Victory
- Speed Demon
- Drifter Master
- Nitro King
- Podium Finishes
- Perfect Lap
- Car Collector
- Master All Tracks

## Technical Details

### Physics System
- Vector-based movement
- Friction and air resistance
- Collision detection and response
- Drift mechanics with speed boost

### Rendering
- HTML5 Canvas 2D rendering
- Particle effects system
- Minimap display
- HUD elements

### Data Persistence
- LocalStorage for settings and stats
- Leaderboard data storage
- Achievement tracking

## Advanced Features

### Debug Console
Access developer features via browser console:

```javascript
// View game information
window.debug.logInfo()

// Show leaderboard
window.debug.showLeaderboard()

// Get performance metrics
window.debug.metrics()

// Simulate race result
window.debug.simulateRace()
```

## Backend Setup (Optional)

For full multiplayer support with server-based leaderboards:

1. **Install Node.js** (v14+)
2. Navigate to `backend/` folder
3. Run `npm install`
4. Configure `server.js` with your settings
5. Run `npm start`

Backend features:
- Real-time WebSocket communication
- Persistent leaderboards
- Room management
- Chat server
- Anti-cheat measures

## Performance Optimization

- Capped frame rate at 60 FPS
- Level of Detail (LOD) system
- Particle effect pooling
- Canvas rendering optimization
- Lazy loading of assets

## Browser Compatibility

| Browser | Status | Min Version |
|---------|--------|-------------|
| Chrome | ✅ Full | 90 |
| Firefox | ✅ Full | 88 |
| Safari | ✅ Full | 14 |
| Edge | ✅ Full | 90 |
| Opera | ✅ Full | 76 |

## Known Limitations

- Multiplayer requires backend server setup
- Sound effects not included (add your own)
- Limited to 8 players per room
- Mobile touch controls not yet implemented

## Future Roadmap 🗺️

- [ ] Mobile touch controls
- [ ] Split-screen local multiplayer
- [ ] Advanced weather system
- [ ] Damage and car customization
- [ ] Career mode with sponsorships
- [ ] Battle royale racing mode
- [ ] VR support
- [ ] Replays and spectate mode
- [ ] Cross-platform play
- [ ] Trading card system

## Contributing

Found a bug? Have a feature idea? Feel free to:
1. Open an issue
2. Submit a pull request
3. Contact the development team

## License

ShadowForge © 2024. All rights reserved.

## Credits

**Development Team**
- Game Engine: Vanilla JavaScript
- Physics: Custom implementation
- UI/UX: Modern web standards
- Audio: (To be added)

## Support

For issues, questions, or feedback:
- Email: support@shadowforge-racing.com
- Discord: https://discord.gg/shadowforge
- Website: https://shadowforge-racing.com

---

**Happy Racing! 🏁**

*May your lap times be fast and your drifts perfect.*
