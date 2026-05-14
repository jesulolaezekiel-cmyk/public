# 🎮 SHADOWFORGE Racing Game - Quick Start Guide

## 🚀 How to Play

### Open the Game
```
File: racing-game.html
Location: c:\Users\hp\OneDrive\Desktop\ShadowForge\racing-game.html
```

1. Double-click `racing-game.html` OR
2. Open in any web browser (Chrome, Firefox, Edge, Safari)

### Game Sequence

**1. Loading Screen (30 seconds)**
   - Watch the animated SHADOWFORGE logo
   - See the progress bar fill to 100%
   - Status text updates (Initializing → Engine → Ready)

**2. Car Selection**
   - 🔴 **GT Sports** - Balanced performance
   - 🟠 **Vortex Supercar** - High speed
   - 🟢 **Titan Muscle** - High acceleration
   - 🔵 **Hyperdrive X** - Ultimate performance
   - Click car selector buttons to preview
   - View real-time stats
   - Click **"SELECT CAR & RACE"**

**3. Gameplay**
   - Drive on the circular track
   - Collect coins for points
   - Avoid hazards and obstacles
   - Compete against AI racers
   - Watch your position update

## 🎮 Controls

### Keyboard
| Key | Action |
|-----|--------|
| **W** | Accelerate |
| **S** | Brake/Reverse |
| **A** | Turn Left |
| **D** | Turn Right |
| **Space** | Handbrake |
| **Shift** | Nitro Boost |
| **P** | Pause (or click Pause button) |

### Mobile/Touchscreen
- ⬅️ **Left Button** - Turn left
- ➡️ **Right Button** - Turn right
- ⬆️ **Up Button** - Accelerate
- ⬇️ **Down Button** - Brake
- ⚡ **Nitro Button** - Boost

## 📊 HUD Guide

### Speedometer (Top Right)
- Shows current speed in KM/H
- Cyan-colored display
- Real-time updates

### Coins Counter (Top Left)
- 🪙 Icon with coin count
- Increases when collecting coins
- Shows total score

### Nitro Meter (Left Side)
- Orange energy bar
- Fill depletes when using boost
- Automatically recharges
- Strategy: Save for critical moments

### Position Indicator (Left Side)
- Shows current position (1-4)
- Updates based on proximity to other cars
- Calculated from distance to starting point

### Mini-Map (Bottom Right)
- 200x200 pixel circular track
- 🔵 Cyan dot = Your car
- 🔴 Red dots = Other cars
- White line = Your direction

### Pause Button (Top Center)
- Click to pause game
- Shows resume/menu options
- Pauses all action

## 🎯 Gameplay Tips

### Scoring
- 🪙 Collect coins = +10 points each
- Find clusters for quick points
- Blue boost pads recharge nitro

### Speed Management
- ⚡ Use Nitro wisely - it's limited
- Save boost for passing opponents
- Handbrake for sharp turns
- Use Space for controlled drifts

### Racing Strategy
- Learn the track layout
- Cut corners carefully
- Avoid red obstacles
- Watch the mini-map
- Stay ahead of AI racers

### Hazards to Avoid
- 🛑 Red barriers - Block path
- ⚫ Oil spills - Slippery surface
- 🔶 Construction cones - Slow you down
- Vehicles - Collision damage

## 🔧 Customization

### Change Game Settings
Edit `js/racing-engine/config.js`:

```javascript
// Camera distance (default: 40)
GAME_CONFIG.camera.distance = 40;

// Car max speed (default: 300)
GAME_CONFIG.car.maxSpeed = 300;

// Traffic count (default: 12)
GAME_CONFIG.traffic.count = 12;

// Day or night (default: 'day')
GAME_CONFIG.graphics.timeOfDay = 'day';

// AI difficulty (default: 'medium')
GAME_CONFIG.opponents.difficulty = 'medium'; // easy, medium, hard
```

## 📱 Mobile Play

### On-Screen Controls
- 5 circular buttons on left side
- Touch to interact
- Buttons show visual feedback
- Layout adapts to screen size

### Touch Steering
- Swipe left/right to steer
- Touch and hold for continuous input
- Responsive gesture handling

### Screen Orientation
- Works in portrait and landscape
- Full-screen experience
- Auto-scaling UI

## 🐛 Troubleshooting

### Game Won't Load
- Check browser console (F12)
- Ensure all files are in correct folders
- Use modern browser (Chrome, Firefox, Edge)

### Black Screen
- ✅ **Fixed!** Game loads with full 3D world
- If occurs: Reload page
- Check browser hardware acceleration

### No Sound
- ✅ Sound framework ready
- Can add audio files to extend

### Slow Performance
- Reduce GAME_CONFIG graphics settings
- Lower shadow resolution
- Disable advanced effects

### Controls Not Responding
- Click game area to focus
- Ensure browser is active
- Check keyboard layout

## 📚 Documentation Files

In the ShadowForge folder:

| File | Purpose |
|------|---------|
| `racing-game.html` | Main game file - START HERE |
| `GAME_IMPLEMENTATION_GUIDE.md` | Detailed features |
| `PROJECT_COMPLETION_SUMMARY.md` | Executive summary |
| `DELIVERABLES.md` | File structure & inventory |
| `config.js` | Customization options |

## 🎨 World Features

### Buildings
- 8+ unique structures
- Glass windows with lighting
- Various heights
- Realistic materials

### Roads
- Circular main track
- Yellow lane markings
- Multiple intersection points
- Side roads available

### Street Elements
- Glowing street lights
- Traffic signs
- Billboards
- Trees and foliage

### Collectibles
- 🪙 Coins (yellow, spinning)
- 💨 Boost pads (green, glowing)
- ⛽ Fuel pickups (orange)

## 🏎️ Car Specifications

### GT Sports 🔴
- Speed: 70%
- Acceleration: 75%
- Handling: 80%
- Boost: 65%

### Vortex Supercar 🟠
- Speed: 95%
- Acceleration: 70%
- Handling: 70%
- Boost: 90%

### Titan Muscle 🟢
- Speed: 75%
- Acceleration: 95%
- Handling: 65%
- Boost: 80%

### Hyperdrive X 🔵
- Speed: 100%
- Acceleration: 85%
- Handling: 75%
- Boost: 100%

## 🎯 Achievements

- Collect 50+ coins
- Stay in 1st position
- Complete lap
- Use nitro boost
- Avoid all obstacles

## 📊 Technical Details

- **Engine**: Three.js 3D graphics
- **Language**: HTML5 + JavaScript
- **Graphics**: WebGL
- **Physics**: Custom implementation
- **Optimization**: LOD, shadow mapping
- **Responsive**: All screen sizes
- **Browser**: Modern browsers (Chrome, Firefox, Edge, Safari)

## 🚀 Advanced Features

### Physics System
- Realistic acceleration/deceleration
- Velocity-based movement
- Friction and damping
- Angular velocity for turning

### AI System
- 3 difficulty levels
- Intelligent path following
- Collision avoidance
- Behavior customization

### Camera System
- 3 view modes (behind, elevated, orbital)
- Smooth interpolation
- Dynamic adjustment

## 🎊 Game Ready

✅ Loading screen functional
✅ Car selection working
✅ 3D world rendered
✅ Controls responsive
✅ HUD updating
✅ AI racing
✅ No black screen
✅ Performance optimized

**You're ready to race!** 🏁💨

---

**File**: racing-game.html
**Status**: FULLY FUNCTIONAL ✅
**Quality**: PRODUCTION READY ✅

Enjoy SHADOWFORGE Racing! 🎮🏎️
