// Car Dashboard Simulator
class CarDashboard {
    constructor() {
        // Vehicle state
        this.speed = 0;
        this.rpm = 0;
        this.fuel = 100;
        this.temperature = 90;
        this.odometer = 0;
        this.tripMeter = 0;
        this.gear = 0; // 0 = Neutral, 1-6 = Gears
        this.gearNames = ['N', '1', '2', '3', '4', '5', '6'];

        // Control states
        this.isAccelerating = false;
        this.isBraking = false;
        this.leftTurnSignal = false;
        this.rightTurnSignal = false;
        this.hazardLights = false;

        // Animation intervals
        this.turnSignalInterval = null;
        this.simulationInterval = null;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startSimulation();
        this.updateAllGauges();
    }

    setupEventListeners() {
        // Accelerate button
        const accelerateBtn = document.getElementById('accelerateBtn');
        accelerateBtn.addEventListener('mousedown', () => this.startAccelerating());
        accelerateBtn.addEventListener('mouseup', () => this.stopAccelerating());
        accelerateBtn.addEventListener('mouseleave', () => this.stopAccelerating());
        accelerateBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startAccelerating();
        });
        accelerateBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.stopAccelerating();
        });

        // Brake button
        const brakeBtn = document.getElementById('brakeBtn');
        brakeBtn.addEventListener('mousedown', () => this.startBraking());
        brakeBtn.addEventListener('mouseup', () => this.stopBraking());
        brakeBtn.addEventListener('mouseleave', () => this.stopBraking());
        brakeBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startBraking();
        });
        brakeBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.stopBraking();
        });

        // Turn signals
        document.getElementById('leftTurnBtn').addEventListener('click', () => this.toggleLeftTurn());
        document.getElementById('rightTurnBtn').addEventListener('click', () => this.toggleRightTurn());

        // Gear controls
        document.getElementById('gearUpBtn').addEventListener('click', () => this.shiftGearUp());
        document.getElementById('gearDownBtn').addEventListener('click', () => this.shiftGearDown());

        // Other controls
        document.getElementById('hazardBtn').addEventListener('click', () => this.toggleHazard());
        document.getElementById('resetTripBtn').addEventListener('click', () => this.resetTrip());

        // Keyboard controls
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
    }

    handleKeyDown(e) {
        switch(e.key) {
            case 'ArrowUp':
            case 'w':
                e.preventDefault();
                this.startAccelerating();
                break;
            case 'ArrowDown':
            case 's':
                e.preventDefault();
                this.startBraking();
                break;
            case 'ArrowLeft':
            case 'a':
                e.preventDefault();
                this.toggleLeftTurn();
                break;
            case 'ArrowRight':
            case 'd':
                e.preventDefault();
                this.toggleRightTurn();
                break;
            case 'q':
                this.shiftGearDown();
                break;
            case 'e':
                this.shiftGearUp();
                break;
        }
    }

    handleKeyUp(e) {
        switch(e.key) {
            case 'ArrowUp':
            case 'w':
                this.stopAccelerating();
                break;
            case 'ArrowDown':
            case 's':
                this.stopBraking();
                break;
        }
    }

    startAccelerating() {
        if (this.gear === 0) {
            this.gear = 1;
            this.updateGearDisplay();
        }
        this.isAccelerating = true;
        document.getElementById('accelerateBtn').classList.add('active');
    }

    stopAccelerating() {
        this.isAccelerating = false;
        document.getElementById('accelerateBtn').classList.remove('active');
    }

    startBraking() {
        this.isBraking = true;
        document.getElementById('brakeBtn').classList.add('active');
    }

    stopBraking() {
        this.isBraking = false;
        document.getElementById('brakeBtn').classList.remove('active');
    }

    toggleLeftTurn() {
        if (this.hazardLights) return;
        this.leftTurnSignal = !this.leftTurnSignal;
        this.rightTurnSignal = false;
        this.updateTurnSignals();
    }

    toggleRightTurn() {
        if (this.hazardLights) return;
        this.rightTurnSignal = !this.rightTurnSignal;
        this.leftTurnSignal = false;
        this.updateTurnSignals();
    }

    toggleHazard() {
        this.hazardLights = !this.hazardLights;
        if (this.hazardLights) {
            this.leftTurnSignal = false;
            this.rightTurnSignal = false;
        }
        this.updateTurnSignals();
    }

    updateTurnSignals() {
        clearInterval(this.turnSignalInterval);

        const leftSignal = document.getElementById('leftSignal');
        const rightSignal = document.getElementById('rightSignal');

        if (!this.leftTurnSignal && !this.rightTurnSignal && !this.hazardLights) {
            leftSignal.classList.remove('active');
            rightSignal.classList.remove('active');
            return;
        }

        this.turnSignalInterval = setInterval(() => {
            if (this.hazardLights) {
                leftSignal.classList.toggle('active');
                rightSignal.classList.toggle('active');
            } else if (this.leftTurnSignal) {
                leftSignal.classList.toggle('active');
                rightSignal.classList.remove('active');
            } else if (this.rightTurnSignal) {
                rightSignal.classList.toggle('active');
                leftSignal.classList.remove('active');
            }
        }, 500);
    }

    shiftGearUp() {
        if (this.gear < 6) {
            this.gear++;
            this.updateGearDisplay();
        }
    }

    shiftGearDown() {
        if (this.gear > 0) {
            this.gear--;
            this.updateGearDisplay();
        }
    }

    updateGearDisplay() {
        document.getElementById('gearIndicator').textContent = this.gearNames[this.gear];
    }

    resetTrip() {
        this.tripMeter = 0;
        this.updateOdometer();
    }

    startSimulation() {
        this.simulationInterval = setInterval(() => {
            this.updatePhysics();
            this.updateAllGauges();
        }, 50);
    }

    updatePhysics() {
        // Speed calculations
        if (this.isAccelerating && this.gear > 0) {
            const maxSpeedForGear = this.gear * 40; // Max speed per gear
            const acceleration = 0.5 + (this.gear * 0.2);

            if (this.speed < maxSpeedForGear) {
                this.speed += acceleration;
            }

            // Auto shift at high RPM
            if (this.rpm > 6.5 && this.gear < 6) {
                this.shiftGearUp();
            }
        }

        if (this.isBraking) {
            this.speed -= 2;
            if (this.speed < 0) this.speed = 0;
        }

        // Natural deceleration
        if (!this.isAccelerating && !this.isBraking) {
            this.speed -= 0.1;
            if (this.speed < 0) this.speed = 0;
        }

        // RPM calculations based on speed and gear
        if (this.gear > 0) {
            this.rpm = (this.speed / this.gear) * 0.15 + 1;
        } else {
            this.rpm = 0.5 + (Math.random() * 0.2);
        }

        if (this.speed === 0 && !this.isAccelerating) {
            this.rpm = 0.5 + (Math.random() * 0.1);
        }

        // Fuel consumption
        if (this.speed > 0) {
            this.fuel -= 0.001 * (1 + this.speed / 200);
            if (this.fuel < 0) this.fuel = 0;
        }

        // Temperature
        if (this.speed > 100) {
            this.temperature += 0.01;
            if (this.temperature > 110) this.temperature = 110;
        } else if (this.temperature > 90) {
            this.temperature -= 0.02;
        }

        // Odometer
        const distance = (this.speed / 3600) * 0.05; // km per tick
        this.odometer += distance;
        this.tripMeter += distance;

        // Warning lights
        this.updateWarningLights();
    }

    updateWarningLights() {
        const engineLight = document.getElementById('engineLight');
        const batteryLight = document.getElementById('batteryLight');

        // Engine warning at high temp
        if (this.temperature > 100) {
            engineLight.classList.add('active');
        } else {
            engineLight.classList.remove('active');
        }

        // Battery warning at low fuel
        if (this.fuel < 15) {
            batteryLight.classList.add('active');
        } else {
            batteryLight.classList.remove('active');
        }
    }

    updateAllGauges() {
        this.updateSpeedGauge();
        this.updateRPMGauge();
        this.updateFuelGauge();
        this.updateTempGauge();
        this.updateOdometer();
    }

    updateSpeedGauge() {
        const maxSpeed = 240;
        const percentage = Math.min(this.speed / maxSpeed, 1);
        const angle = percentage * 210; // 210 degrees arc

        const path = this.describeArc(150, 150, 127.5, -105, -105 + angle);
        document.getElementById('speedProgress').setAttribute('d', path);
        document.getElementById('speedValue').textContent = Math.round(this.speed);
    }

    updateRPMGauge() {
        const maxRPM = 8;
        const percentage = Math.min(this.rpm / maxRPM, 1);
        const angle = percentage * 210;

        const path = this.describeArc(100, 100, 85, -105, -105 + angle);
        document.getElementById('rpmProgress').setAttribute('d', path);
        document.getElementById('rpmValue').textContent = this.rpm.toFixed(1);
    }

    updateFuelGauge() {
        const percentage = this.fuel / 100;
        const angle = percentage * 210;

        const path = this.describeArc(100, 100, 85, -105, -105 + angle);
        document.getElementById('fuelProgress').setAttribute('d', path);
        document.getElementById('fuelValue').textContent = Math.round(this.fuel);
    }

    updateTempGauge() {
        const minTemp = 60;
        const maxTemp = 120;
        const percentage = (this.temperature - minTemp) / (maxTemp - minTemp);
        const angle = percentage * 210;

        const path = this.describeArc(60, 60, 50, -105, -105 + angle);
        document.getElementById('tempProgress').setAttribute('d', path);
        document.getElementById('tempValue').textContent = Math.round(this.temperature);
    }

    updateOdometer() {
        document.getElementById('odometer').textContent = this.odometer.toFixed(1).padStart(7, '0');
        document.getElementById('tripMeter').textContent = this.tripMeter.toFixed(1);
    }

    // Helper function to create SVG arc paths
    describeArc(x, y, radius, startAngle, endAngle) {
        const start = this.polarToCartesian(x, y, radius, endAngle);
        const end = this.polarToCartesian(x, y, radius, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

        const d = [
            "M", start.x, start.y,
            "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
        ].join(" ");

        return d;
    }

    polarToCartesian(centerX, centerY, radius, angleInDegrees) {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;

        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const dashboard = new CarDashboard();
    console.log('Car Dashboard initialized! Use Arrow Keys or WASD to drive, Q/E for gears.');
});
