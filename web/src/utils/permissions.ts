import type { PermissionType, PermissionStatus } from '@/types';

export async function requestFullscreen(element: HTMLElement): Promise<PermissionStatus> {
  try {
    const elem = element as any;
    
    if (elem.requestFullscreen) {
      await elem.requestFullscreen();
    } else if (elem.mozRequestFullScreen) {
      await elem.mozRequestFullScreen();
    } else if (elem.webkitRequestFullscreen) {
      await elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
      await elem.msRequestFullscreen();
    } else {
      return {
        type: 'fullscreen',
        granted: false,
        requested: true,
        error: 'Fullscreen API not supported',
      };
    }

    return {
      type: 'fullscreen',
      granted: true,
      requested: true,
    };
  } catch (error) {
    return {
      type: 'fullscreen',
      granted: false,
      requested: true,
      error: error instanceof Error ? error.message : 'Failed to enter fullscreen',
    };
  }
}

export function exitFullscreen(): void {
  const doc = document as any;
  
  if (doc.exitFullscreen) {
    doc.exitFullscreen();
  } else if (doc.mozCancelFullScreen) {
    doc.mozCancelFullScreen();
  } else if (doc.webkitExitFullscreen) {
    doc.webkitExitFullscreen();
  } else if (doc.msExitFullscreen) {
    doc.msExitFullscreen();
  }
}

export function isFullscreen(): boolean {
  const doc = document as any;
  return !!(
    doc.fullscreenElement ||
    doc.mozFullScreenElement ||
    doc.webkitFullscreenElement ||
    doc.msFullscreenElement
  );
}

export async function requestPointerLock(element: HTMLElement): Promise<PermissionStatus> {
  try {
    const elem = element as any;
    
    if (elem.requestPointerLock) {
      await elem.requestPointerLock();
    } else if (elem.mozRequestPointerLock) {
      await elem.mozRequestPointerLock();
    } else if (elem.webkitRequestPointerLock) {
      await elem.webkitRequestPointerLock();
    } else {
      return {
        type: 'pointerLock',
        granted: false,
        requested: true,
        error: 'Pointer Lock API not supported',
      };
    }

    return {
      type: 'pointerLock',
      granted: true,
      requested: true,
    };
  } catch (error) {
    return {
      type: 'pointerLock',
      granted: false,
      requested: true,
      error: error instanceof Error ? error.message : 'Failed to lock pointer',
    };
  }
}

export function exitPointerLock(): void {
  const doc = document as any;
  
  if (doc.exitPointerLock) {
    doc.exitPointerLock();
  } else if (doc.mozExitPointerLock) {
    doc.mozExitPointerLock();
  } else if (doc.webkitExitPointerLock) {
    doc.webkitExitPointerLock();
  }
}

export function isPointerLocked(): boolean {
  const doc = document as any;
  return !!(
    doc.pointerLockElement ||
    doc.mozPointerLockElement ||
    doc.webkitPointerLockElement
  );
}

export async function requestAudioPermission(): Promise<PermissionStatus> {
  try {
    // Create and resume AudioContext to handle autoplay restrictions
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    
    if (!AudioContextClass) {
      return {
        type: 'audio',
        granted: false,
        requested: true,
        error: 'Web Audio API not supported',
      };
    }

    const audioContext = new AudioContextClass();
    
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    // Close the test context
    await audioContext.close();

    return {
      type: 'audio',
      granted: true,
      requested: true,
    };
  } catch (error) {
    return {
      type: 'audio',
      granted: false,
      requested: true,
      error: error instanceof Error ? error.message : 'Failed to initialize audio',
    };
  }
}

export function setupFullscreenListeners(
  onEnter?: () => void,
  onExit?: () => void
): () => void {
  const handleFullscreenChange = () => {
    if (isFullscreen()) {
      onEnter?.();
    } else {
      onExit?.();
    }
  };

  document.addEventListener('fullscreenchange', handleFullscreenChange);
  document.addEventListener('mozfullscreenchange', handleFullscreenChange);
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
  document.addEventListener('msfullscreenchange', handleFullscreenChange);

  // Return cleanup function
  return () => {
    document.removeEventListener('fullscreenchange', handleFullscreenChange);
    document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
    document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.removeEventListener('msfullscreenchange', handleFullscreenChange);
  };
}

export function setupPointerLockListeners(
  onLock?: () => void,
  onUnlock?: () => void
): () => void {
  const handlePointerLockChange = () => {
    if (isPointerLocked()) {
      onLock?.();
    } else {
      onUnlock?.();
    }
  };

  const handlePointerLockError = () => {
    console.error('Pointer lock failed');
    onUnlock?.();
  };

  document.addEventListener('pointerlockchange', handlePointerLockChange);
  document.addEventListener('mozpointerlockchange', handlePointerLockChange);
  document.addEventListener('webkitpointerlockchange', handlePointerLockChange);
  
  document.addEventListener('pointerlockerror', handlePointerLockError);
  document.addEventListener('mozpointerlockerror', handlePointerLockError);
  document.addEventListener('webkitpointerlockerror', handlePointerLockError);

  // Return cleanup function
  return () => {
    document.removeEventListener('pointerlockchange', handlePointerLockChange);
    document.removeEventListener('mozpointerlockchange', handlePointerLockChange);
    document.removeEventListener('webkitpointerlockchange', handlePointerLockChange);
    
    document.removeEventListener('pointerlockerror', handlePointerLockError);
    document.removeEventListener('mozpointerlockerror', handlePointerLockError);
    document.removeEventListener('webkitpointerlockerror', handlePointerLockError);
  };
}
