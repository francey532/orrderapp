# Interactive Car Dashboard

An immersive, browser-based car dashboard simulator with realistic gauges, controls, and animations. Experience the thrill of driving from your browser!

## Features

### Realistic Gauges
- **Speedometer**: Displays speed from 0-240 km/h with gradient color effects
- **RPM Gauge**: Shows engine RPM (0-8k) with automatic calculations based on speed and gear
- **Fuel Gauge**: Monitors fuel consumption (0-100%)
- **Temperature Gauge**: Tracks engine temperature (60-120°C)

### Interactive Controls
- **Accelerate**: Press and hold to increase speed
- **Brake**: Press and hold to decrease speed
- **Gear Shifting**: Manual gear control (Neutral, 1-6)
- **Turn Signals**: Left and right turn indicators
- **Hazard Lights**: Emergency flashers
- **Trip Computer**: Odometer and trip meter

### Advanced Features
- Realistic physics simulation
- Auto-shifting at high RPM
- Fuel consumption based on speed
- Engine temperature management
- Warning lights (engine and low fuel)
- Smooth animations and transitions
- Keyboard controls support
- Touch-friendly mobile interface

## How to Use

### Getting Started
1. Open `index.html` in any modern web browser
2. The dashboard will initialize automatically
3. Start driving using the controls below!

### Controls

#### Mouse/Touch Controls
- **Accelerate Button**: Click/tap and hold to accelerate
- **Brake Button**: Click/tap and hold to brake
- **Left Turn**: Click to toggle left turn signal
- **Right Turn**: Click to toggle right turn signal
- **Gear Up**: Shift to higher gear
- **Gear Down**: Shift to lower gear
- **Hazard**: Toggle hazard lights
- **Reset Trip**: Reset trip meter to zero

#### Keyboard Controls
- **W** or **↑**: Accelerate
- **S** or **↓**: Brake
- **A** or **←**: Toggle left turn signal
- **D** or **→**: Toggle right turn signal
- **Q**: Shift gear down
- **E**: Shift gear up

### Driving Tips
1. Start in **Neutral (N)** - press Accelerate to automatically shift to 1st gear
2. Watch the **RPM gauge** - shift up when it gets into the red zone (6.5k+)
3. Each gear has a maximum speed: Gear 1: 40 km/h, Gear 2: 80 km/h, etc.
4. Monitor the **temperature** - driving fast for too long will trigger the engine warning
5. Keep an eye on **fuel** - you'll get a low fuel warning at 15%
6. The **trip meter** tracks distance for your current journey

## Technical Details

### Technologies Used
- **HTML5**: Structure and SVG graphics
- **CSS3**: Animations, gradients, and responsive design
- **Vanilla JavaScript**: Physics simulation and interactivity

### Physics Simulation
- Real-time speed and RPM calculations
- Gear-based acceleration and max speed
- Natural deceleration and friction
- Fuel consumption modeling
- Engine temperature dynamics

### Browser Compatibility
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

### Performance
- 60 FPS smooth animations
- Optimized SVG rendering
- Efficient physics calculations (20Hz update rate)

## Project Structure

```
orrderapp/
├── index.html      # Main HTML structure
├── styles.css      # Styling and animations
├── app.js          # Interactive logic and physics
└── README.md       # Documentation
```

## Customization

### Modify Maximum Speed
Edit `app.js` line in `updateSpeedGauge()`:
```javascript
const maxSpeed = 240; // Change this value
```

### Adjust Fuel Consumption
Edit `app.js` in `updatePhysics()`:
```javascript
this.fuel -= 0.001 * (1 + this.speed / 200); // Adjust multiplier
```

### Change Color Themes
Edit `styles.css` to customize colors:
```css
/* Main gradient colors */
background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%);
```

## Future Enhancements
- Night/day mode toggle
- Multiple car profiles
- Sound effects
- GPS/map integration
- Performance statistics
- Fuel refill functionality
- Damage simulation
- Weather effects

## License
MIT License - Feel free to use and modify!

## Credits
Created with passion for automotive enthusiasts and developers alike.

---

**Happy Driving!**
