# Advanced Car Simulator with AI

A professional web-based car simulator featuring advanced AI, realistic physics, and a modern UI.

## Features

### 🚗 Realistic Car Physics
- Acceleration and braking dynamics
- Steering mechanics with smooth handling
- Friction and momentum simulation
- Gear system with automatic shifting

### 🤖 Advanced AI System
- **Autonomous Driving Mode**: Enable AI to take control
- **Obstacle Detection**: AI detects and avoids traffic
- **Lane Keeping**: Maintains proper lane position
- **Adaptive Speed**: Adjusts speed based on traffic conditions
- **Collision Avoidance**: Intelligent path planning

### 🎨 Professional UI/UX
- Modern glassmorphism design
- Real-time HUD (Heads-Up Display)
  - Speedometer (KM/H)
  - Gear indicator
  - Distance tracker
  - Timer
- Responsive controls
- Smooth animations

### 🌍 Rich Environment
- Procedurally generated scenery
- Trees and buildings
- Multiple lanes highway
- Dynamic traffic system
- Day time lighting with shadows

## Controls

### Keyboard
- **W / ↑** - Accelerate
- **S / ↓** - Brake
- **A / ←** - Steer Left
- **D / →** - Steer Right
- **Space** - Handbrake

### UI Buttons
- **Start Engine** - Start/Stop the car engine
- **Enable AI** - Toggle autonomous driving mode
- **Reset** - Reset the simulation

## Installation & Running

```bash
# Navigate to the project directory
cd car-simulator

# Install dependencies (already done)
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The application will be available at `http://localhost:5173` (or next available port).

## Technology Stack

- **Three.js** - 3D graphics rendering
- **Vite** - Fast build tool and dev server
- **HTML5/CSS3** - Modern web standards
- **JavaScript ES6+** - Clean, modular code

## Project Structure

```
car-simulator/
├── index.html          # Main HTML file
├── style.css           # Professional styling
├── main.js            # Core simulation logic
├── package.json       # Dependencies and scripts
└── README.md          # Documentation
```

## How to Use

1. Click **"Start Engine"** to begin
2. Use keyboard controls to drive manually, OR
3. Click **"Enable AI"** for autonomous driving
4. Watch as AI navigates through traffic
5. Click **"Reset"** to restart the simulation

## AI Features Detail

The AI system includes:
- **Sensor Simulation**: Detects obstacles within 50m range
- **Decision Making**: Chooses optimal speed and steering
- **Lane Management**: Returns to center lane when clear
- **Speed Regulation**: Maintains safe following distance
- **Smooth Control**: Gradual acceleration and steering inputs

## Browser Compatibility

Works on all modern browsers:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Performance

- Optimized 3D rendering
- Efficient collision detection
- Smooth 60 FPS animation
- Responsive to window resizing

---

**Enjoy the ride! 🏎️**
