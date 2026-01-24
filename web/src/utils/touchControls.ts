// Mobile touch controls
export interface TouchControl {
  id: string;
  type: 'button' | 'joystick' | 'dpad';
  position: { x: number; y: number };
  size: { width: number; height: number };
  action: string;
}

export interface TouchState {
  active: boolean;
  touchId: number;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  deltaX: number;
  deltaY: number;
}

export interface VirtualJoystickState {
  x: number; // -1 to 1
  y: number; // -1 to 1
  angle: number; // 0 to 360
  distance: number; // 0 to 1
}

export class TouchControlManager {
  private canvas: HTMLCanvasElement;
  private overlayCanvas: HTMLCanvasElement;
  private overlayCtx: CanvasRenderingContext2D;
  private touches: Map<number, TouchState> = new Map();
  private controls: TouchControl[] = [];
  private joystickState: VirtualJoystickState = { x: 0, y: 0, angle: 0, distance: 0 };
  private buttons: Map<string, boolean> = new Map();
  private enabled = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    
    // Create overlay canvas for touch controls
    this.overlayCanvas = document.createElement('canvas');
    this.overlayCanvas.style.position = 'absolute';
    this.overlayCanvas.style.top = '0';
    this.overlayCanvas.style.left = '0';
    this.overlayCanvas.style.pointerEvents = 'none';
    this.overlayCanvas.style.zIndex = '1000';
    
    const ctx = this.overlayCanvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get 2D context for overlay canvas');
    }
    this.overlayCtx = ctx;

    this.setupEventListeners();
    this.setupControls();
  }

  private setupEventListeners(): void {
    this.canvas.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    this.canvas.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', this.handleTouchEnd, { passive: false });
    this.canvas.addEventListener('touchcancel', this.handleTouchEnd, { passive: false });
  }

  private setupControls(): void {
    // Define touch control layout for mobile
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    // Virtual joystick (left side, bottom)
    this.controls.push({
      id: 'joystick',
      type: 'joystick',
      position: { x: 80, y: screenHeight - 120 },
      size: { width: 120, height: 120 },
      action: 'move',
    });

    // Fire button (right side, bottom)
    this.controls.push({
      id: 'fire',
      type: 'button',
      position: { x: screenWidth - 100, y: screenHeight - 120 },
      size: { width: 80, height: 80 },
      action: 'fire',
    });

    // Use/Action button
    this.controls.push({
      id: 'use',
      type: 'button',
      position: { x: screenWidth - 200, y: screenHeight - 120 },
      size: { width: 80, height: 80 },
      action: 'use',
    });

    // Weapon change buttons (right side, middle)
    this.controls.push({
      id: 'weapon_next',
      type: 'button',
      position: { x: screenWidth - 80, y: screenHeight - 250 },
      size: { width: 60, height: 60 },
      action: 'weapon_next',
    });

    this.controls.push({
      id: 'weapon_prev',
      type: 'button',
      position: { x: screenWidth - 80, y: screenHeight - 320 },
      size: { width: 60, height: 60 },
      action: 'weapon_prev',
    });

    // Menu button (top right)
    this.controls.push({
      id: 'menu',
      type: 'button',
      position: { x: screenWidth - 80, y: 40 },
      size: { width: 60, height: 60 },
      action: 'menu',
    });
  }

  private handleTouchStart = (e: TouchEvent): void => {
    e.preventDefault();
    
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const control = this.getTouchedControl(touch.clientX, touch.clientY);
      
      if (control) {
        this.touches.set(touch.identifier, {
          active: true,
          touchId: touch.identifier,
          startX: touch.clientX,
          startY: touch.clientY,
          currentX: touch.clientX,
          currentY: touch.clientY,
          deltaX: 0,
          deltaY: 0,
        });

        if (control.type === 'button') {
          this.buttons.set(control.action, true);
        }
      }
    }
    
    this.render();
  };

  private handleTouchMove = (e: TouchEvent): void => {
    e.preventDefault();
    
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const state = this.touches.get(touch.identifier);
      
      if (state) {
        state.currentX = touch.clientX;
        state.currentY = touch.clientY;
        state.deltaX = state.currentX - state.startX;
        state.deltaY = state.currentY - state.startY;

        // Update joystick if this touch is on the joystick
        const control = this.controls.find(c => c.id === 'joystick');
        if (control && this.isTouchInControl(touch.clientX, touch.clientY, control)) {
          this.updateJoystick(state);
        }
      }
    }
    
    this.render();
  };

  private handleTouchEnd = (e: TouchEvent): void => {
    e.preventDefault();
    
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const state = this.touches.get(touch.identifier);
      
      if (state) {
        const control = this.getTouchedControl(state.startX, state.startY);
        
        if (control) {
          if (control.type === 'button') {
            this.buttons.set(control.action, false);
          } else if (control.type === 'joystick') {
            this.joystickState = { x: 0, y: 0, angle: 0, distance: 0 };
          }
        }
        
        this.touches.delete(touch.identifier);
      }
    }
    
    this.render();
  };

  private getTouchedControl(x: number, y: number): TouchControl | null {
    for (const control of this.controls) {
      if (this.isTouchInControl(x, y, control)) {
        return control;
      }
    }
    return null;
  }

  private isTouchInControl(x: number, y: number, control: TouchControl): boolean {
    const halfWidth = control.size.width / 2;
    const halfHeight = control.size.height / 2;
    
    return (
      x >= control.position.x - halfWidth &&
      x <= control.position.x + halfWidth &&
      y >= control.position.y - halfHeight &&
      y <= control.position.y + halfHeight
    );
  }

  private updateJoystick(state: TouchState): void {
    const maxDistance = 60; // Maximum joystick displacement in pixels
    
    let dx = state.deltaX;
    let dy = state.deltaY;
    
    const distance = Math.sqrt(dx * dx + dy * dy);
    const clampedDistance = Math.min(distance, maxDistance);
    
    if (distance > 0) {
      dx = (dx / distance) * clampedDistance;
      dy = (dy / distance) * clampedDistance;
    }
    
    this.joystickState = {
      x: dx / maxDistance,
      y: dy / maxDistance,
      angle: Math.atan2(dy, dx) * (180 / Math.PI),
      distance: clampedDistance / maxDistance,
    };
  }

  private render(): void {
    if (!this.enabled) return;

    const ctx = this.overlayCtx;
    ctx.clearRect(0, 0, this.overlayCanvas.width, this.overlayCanvas.height);

    // Render each control
    for (const control of this.controls) {
      if (control.type === 'joystick') {
        this.renderJoystick(control);
      } else if (control.type === 'button') {
        this.renderButton(control);
      }
    }
  }

  private renderJoystick(control: TouchControl): void {
    const ctx = this.overlayCtx;
    const { x, y } = control.position;
    const radius = control.size.width / 2;

    // Draw outer circle
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw inner circle (stick position)
    const stickX = x + this.joystickState.x * (radius - 20);
    const stickY = y + this.joystickState.y * (radius - 20);
    
    ctx.beginPath();
    ctx.arc(stickX, stickY, 25, 0, Math.PI * 2);
    ctx.fillStyle = this.joystickState.distance > 0 
      ? 'rgba(255, 255, 255, 0.5)' 
      : 'rgba(255, 255, 255, 0.3)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.stroke();
  }

  private renderButton(control: TouchControl): void {
    const ctx = this.overlayCtx;
    const { x, y } = control.position;
    const radius = control.size.width / 2;
    const pressed = this.buttons.get(control.action) || false;

    // Draw circle button
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = pressed 
      ? 'rgba(255, 255, 255, 0.5)' 
      : 'rgba(255, 255, 255, 0.2)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw label
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.getButtonLabel(control.action), x, y);
  }

  private getButtonLabel(action: string): string {
    const labels: Record<string, string> = {
      fire: 'FIRE',
      use: 'USE',
      weapon_next: '▲',
      weapon_prev: '▼',
      menu: '☰',
    };
    return labels[action] || action.toUpperCase();
  }

  enable(): void {
    if (this.enabled) return;
    
    this.enabled = true;
    this.overlayCanvas.width = window.innerWidth;
    this.overlayCanvas.height = window.innerHeight;
    
    // Insert overlay after canvas
    if (this.canvas.parentElement) {
      this.canvas.parentElement.appendChild(this.overlayCanvas);
    }
    
    this.render();
  }

  disable(): void {
    this.enabled = false;
    if (this.overlayCanvas.parentElement) {
      this.overlayCanvas.parentElement.removeChild(this.overlayCanvas);
    }
  }

  getJoystickState(): VirtualJoystickState {
    return { ...this.joystickState };
  }

  getButtonState(action: string): boolean {
    return this.buttons.get(action) || false;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  resize(): void {
    this.overlayCanvas.width = window.innerWidth;
    this.overlayCanvas.height = window.innerHeight;
    this.setupControls(); // Recalculate control positions
    this.render();
  }

  cleanup(): void {
    this.disable();
    this.canvas.removeEventListener('touchstart', this.handleTouchStart);
    this.canvas.removeEventListener('touchmove', this.handleTouchMove);
    this.canvas.removeEventListener('touchend', this.handleTouchEnd);
    this.canvas.removeEventListener('touchcancel', this.handleTouchEnd);
  }
}

export function isTouchDevice(): boolean {
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    (navigator as any).msMaxTouchPoints > 0
  );
}

export function isMobileDevice(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}
