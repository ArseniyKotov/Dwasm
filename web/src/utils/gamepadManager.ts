// Gamepad support with connection/disconnection handling
export interface GamepadState {
  id: string;
  index: number;
  connected: boolean;
  buttons: boolean[];
  axes: number[];
  timestamp: number;
}

export type GamepadCallback = (gamepad: GamepadState) => void;

export class GamepadManager {
  private gamepads: Map<number, Gamepad> = new Map();
  private connectCallbacks: GamepadCallback[] = [];
  private disconnectCallbacks: GamepadCallback[] = [];
  private updateCallbacks: Array<(gamepads: GamepadState[]) => void> = [];
  private animationFrameId: number | null = null;
  private isPolling = false;

  constructor() {
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    window.addEventListener('gamepadconnected', this.handleConnect);
    window.addEventListener('gamepaddisconnected', this.handleDisconnect);
  }

  private handleConnect = (e: GamepadEvent): void => {
    console.log(`[Gamepad] Connected: ${e.gamepad.id} (index ${e.gamepad.index})`);
    this.gamepads.set(e.gamepad.index, e.gamepad);
    
    const state = this.gamepadToState(e.gamepad);
    this.connectCallbacks.forEach(cb => cb(state));

    // Start polling if not already
    if (!this.isPolling) {
      this.startPolling();
    }
  };

  private handleDisconnect = (e: GamepadEvent): void => {
    console.log(`[Gamepad] Disconnected: ${e.gamepad.id} (index ${e.gamepad.index})`);
    this.gamepads.delete(e.gamepad.index);
    
    const state = this.gamepadToState(e.gamepad);
    state.connected = false;
    this.disconnectCallbacks.forEach(cb => cb(state));

    // Stop polling if no gamepads
    if (this.gamepads.size === 0) {
      this.stopPolling();
    }
  };

  private gamepadToState(gamepad: Gamepad): GamepadState {
    return {
      id: gamepad.id,
      index: gamepad.index,
      connected: gamepad.connected,
      buttons: Array.from(gamepad.buttons).map(b => b.pressed),
      axes: Array.from(gamepad.axes),
      timestamp: gamepad.timestamp,
    };
  }

  private poll = (): void => {
    // Get current gamepad states (Chrome requires this)
    const gamepads = navigator.getGamepads();
    
    for (let i = 0; i < gamepads.length; i++) {
      const gamepad = gamepads[i];
      if (gamepad) {
        this.gamepads.set(gamepad.index, gamepad);
      }
    }

    // Notify update callbacks
    const states = this.getConnectedGamepads();
    this.updateCallbacks.forEach(cb => cb(states));

    if (this.isPolling) {
      this.animationFrameId = requestAnimationFrame(this.poll);
    }
  };

  startPolling(): void {
    if (this.isPolling) return;
    this.isPolling = true;
    this.poll();
  }

  stopPolling(): void {
    this.isPolling = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  getConnectedGamepads(): GamepadState[] {
    const gamepads = navigator.getGamepads();
    const states: GamepadState[] = [];

    for (let i = 0; i < gamepads.length; i++) {
      const gamepad = gamepads[i];
      if (gamepad && gamepad.connected) {
        states.push(this.gamepadToState(gamepad));
      }
    }

    return states;
  }

  onConnect(callback: GamepadCallback): () => void {
    this.connectCallbacks.push(callback);
    return () => {
      const index = this.connectCallbacks.indexOf(callback);
      if (index > -1) {
        this.connectCallbacks.splice(index, 1);
      }
    };
  }

  onDisconnect(callback: GamepadCallback): () => void {
    this.disconnectCallbacks.push(callback);
    return () => {
      const index = this.disconnectCallbacks.indexOf(callback);
      if (index > -1) {
        this.disconnectCallbacks.splice(index, 1);
      }
    };
  }

  onUpdate(callback: (gamepads: GamepadState[]) => void): () => void {
    this.updateCallbacks.push(callback);
    return () => {
      const index = this.updateCallbacks.indexOf(callback);
      if (index > -1) {
        this.updateCallbacks.splice(index, 1);
      }
    };
  }

  isSupported(): boolean {
    return typeof navigator.getGamepads === 'function';
  }

  cleanup(): void {
    this.stopPolling();
    window.removeEventListener('gamepadconnected', this.handleConnect);
    window.removeEventListener('gamepaddisconnected', this.handleDisconnect);
    this.gamepads.clear();
    this.connectCallbacks = [];
    this.disconnectCallbacks = [];
    this.updateCallbacks = [];
  }
}

// Button mapping for standard gamepad
export enum GamepadButton {
  A = 0,           // Bottom face button
  B = 1,           // Right face button
  X = 2,           // Left face button
  Y = 3,           // Top face button
  L1 = 4,          // Left shoulder
  R1 = 5,          // Right shoulder
  L2 = 6,          // Left trigger
  R2 = 7,          // Right trigger
  SELECT = 8,      // Select/Back
  START = 9,       // Start/Menu
  L3 = 10,         // Left stick press
  R3 = 11,         // Right stick press
  DPAD_UP = 12,    // D-pad up
  DPAD_DOWN = 13,  // D-pad down
  DPAD_LEFT = 14,  // D-pad left
  DPAD_RIGHT = 15, // D-pad right
  HOME = 16,       // Home/Guide (optional)
}

// Axis mapping for standard gamepad
export enum GamepadAxis {
  LEFT_STICK_X = 0,  // Left stick horizontal
  LEFT_STICK_Y = 1,  // Left stick vertical
  RIGHT_STICK_X = 2, // Right stick horizontal
  RIGHT_STICK_Y = 3, // Right stick vertical
}

export function mapGamepadToDoom(state: GamepadState): {
  forward: number;
  strafe: number;
  turn: number;
  fire: boolean;
  use: boolean;
  run: boolean;
  weapon_next: boolean;
  weapon_prev: boolean;
  map: boolean;
  menu: boolean;
} {
  const deadzone = 0.15;
  
  const leftY = Math.abs(state.axes[GamepadAxis.LEFT_STICK_Y] || 0) > deadzone 
    ? -(state.axes[GamepadAxis.LEFT_STICK_Y] || 0) 
    : 0;
  const leftX = Math.abs(state.axes[GamepadAxis.LEFT_STICK_X] || 0) > deadzone 
    ? state.axes[GamepadAxis.LEFT_STICK_X] || 0 
    : 0;
  const rightX = Math.abs(state.axes[GamepadAxis.RIGHT_STICK_X] || 0) > deadzone 
    ? state.axes[GamepadAxis.RIGHT_STICK_X] || 0 
    : 0;

  return {
    forward: leftY,
    strafe: leftX,
    turn: rightX,
    fire: state.buttons[GamepadButton.R1] || state.buttons[GamepadButton.R2] || false,
    use: state.buttons[GamepadButton.A] || false,
    run: state.buttons[GamepadButton.L1] || false,
    weapon_next: state.buttons[GamepadButton.R1] || false,
    weapon_prev: state.buttons[GamepadButton.L1] || false,
    map: state.buttons[GamepadButton.SELECT] || false,
    menu: state.buttons[GamepadButton.START] || false,
  };
}
