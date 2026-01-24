import React, { useState } from 'react';

type HelpSection = 'controls' | 'gameplay' | 'requirements' | 'legal' | 'troubleshooting';

export const HelpSystem: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [activeSection, setActiveSection] = useState<HelpSection>('controls');

  return (
    <div className="help-system">
      <div className="help-header">
        <h2>Help & Documentation</h2>
        {onClose && (
          <button className="close-button" onClick={onClose}>×</button>
        )}
      </div>

      <div className="help-content">
        <nav className="help-nav">
          <button
            className={activeSection === 'controls' ? 'active' : ''}
            onClick={() => setActiveSection('controls')}
          >
            🎮 Controls
          </button>
          <button
            className={activeSection === 'gameplay' ? 'active' : ''}
            onClick={() => setActiveSection('gameplay')}
          >
            📖 Gameplay
          </button>
          <button
            className={activeSection === 'requirements' ? 'active' : ''}
            onClick={() => setActiveSection('requirements')}
          >
            💻 Requirements
          </button>
          <button
            className={activeSection === 'legal' ? 'active' : ''}
            onClick={() => setActiveSection('legal')}
          >
            ⚖️ Legal WADs
          </button>
          <button
            className={activeSection === 'troubleshooting' ? 'active' : ''}
            onClick={() => setActiveSection('troubleshooting')}
          >
            🔧 Troubleshooting
          </button>
        </nav>

        <div className="help-section-content">
          {activeSection === 'controls' && <ControlsHelp />}
          {activeSection === 'gameplay' && <GameplayHelp />}
          {activeSection === 'requirements' && <RequirementsHelp />}
          {activeSection === 'legal' && <LegalWADsHelp />}
          {activeSection === 'troubleshooting' && <TroubleshootingHelp />}
        </div>
      </div>
    </div>
  );
};

const ControlsHelp: React.FC = () => (
  <div className="help-section">
    <h3>Control Reference</h3>

    <div className="control-group">
      <h4>Keyboard Controls</h4>
      <table className="controls-table">
        <thead>
          <tr>
            <th>Action</th>
            <th>Key</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Move Forward</td><td>W or ↑</td></tr>
          <tr><td>Move Backward</td><td>S or ↓</td></tr>
          <tr><td>Turn Left</td><td>A or ←</td></tr>
          <tr><td>Turn Right</td><td>D or →</td></tr>
          <tr><td>Strafe Left</td><td>Q or ,</td></tr>
          <tr><td>Strafe Right</td><td>E or .</td></tr>
          <tr><td>Fire</td><td>Ctrl or Left Mouse</td></tr>
          <tr><td>Use/Activate</td><td>Space</td></tr>
          <tr><td>Run</td><td>Shift</td></tr>
          <tr><td>Next Weapon</td><td>Mouse Wheel Up</td></tr>
          <tr><td>Previous Weapon</td><td>Mouse Wheel Down</td></tr>
          <tr><td>Weapon 1-7</td><td>Number Keys 1-7</td></tr>
          <tr><td>Automap</td><td>Tab</td></tr>
          <tr><td>Menu</td><td>Esc</td></tr>
        </tbody>
      </table>
    </div>

    <div className="control-group">
      <h4>Gamepad Controls</h4>
      <table className="controls-table">
        <thead>
          <tr>
            <th>Action</th>
            <th>Button</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Move</td><td>Left Stick</td></tr>
          <tr><td>Turn</td><td>Right Stick</td></tr>
          <tr><td>Fire</td><td>R1 / R2</td></tr>
          <tr><td>Use</td><td>A / Cross</td></tr>
          <tr><td>Run</td><td>L1</td></tr>
          <tr><td>Next Weapon</td><td>R1</td></tr>
          <tr><td>Previous Weapon</td><td>L1</td></tr>
          <tr><td>Automap</td><td>Select</td></tr>
          <tr><td>Menu</td><td>Start</td></tr>
        </tbody>
      </table>
    </div>

    <div className="control-group">
      <h4>Touch Controls (Mobile)</h4>
      <ul>
        <li><strong>Virtual Joystick (Left):</strong> Movement</li>
        <li><strong>Fire Button (Right):</strong> Shoot weapon</li>
        <li><strong>Use Button:</strong> Activate switches and doors</li>
        <li><strong>Weapon Buttons:</strong> Change weapons</li>
        <li><strong>Menu Button (Top):</strong> Open menu</li>
      </ul>
    </div>
  </div>
);

const GameplayHelp: React.FC = () => (
  <div className="help-section">
    <h3>Gameplay Guide</h3>

    <div className="gameplay-section">
      <h4>Getting Started</h4>
      <ol>
        <li>Upload a DOOM IWAD file (e.g., DOOM.WAD, DOOM2.WAD)</li>
        <li>Optionally upload PWAD files (mods) to enhance the game</li>
        <li>Configure your game settings (skill level, episode, etc.)</li>
        <li>Click "Start Game" to begin playing</li>
      </ol>
    </div>

    <div className="gameplay-section">
      <h4>Game Objectives</h4>
      <ul>
        <li>Navigate through levels, finding keys and switches</li>
        <li>Defeat monsters using various weapons</li>
        <li>Collect health, armor, and ammunition</li>
        <li>Find the exit to progress to the next level</li>
        <li>Discover secrets for bonuses</li>
      </ul>
    </div>

    <div className="gameplay-section">
      <h4>Skill Levels</h4>
      <ul>
        <li><strong>I'm Too Young to Die:</strong> Easiest, half damage taken</li>
        <li><strong>Hey, Not Too Rough:</strong> Easy difficulty</li>
        <li><strong>Hurt Me Plenty:</strong> Normal difficulty</li>
        <li><strong>Ultra-Violence:</strong> Hard difficulty</li>
        <li><strong>Nightmare:</strong> Hardest, respawning monsters</li>
      </ul>
    </div>

    <div className="gameplay-section">
      <h4>Tips & Tricks</h4>
      <ul>
        <li>Always keep moving to avoid enemy fire</li>
        <li>Save ammunition by using the appropriate weapon for each enemy</li>
        <li>Look for secret walls and hidden areas</li>
        <li>Collect health and armor before they're needed</li>
        <li>Listen for audio cues that indicate nearby enemies or secrets</li>
        <li>Use the automap (Tab) to navigate complex levels</li>
      </ul>
    </div>
  </div>
);

const RequirementsHelp: React.FC = () => (
  <div className="help-section">
    <h3>System Requirements</h3>

    <div className="requirements-section">
      <h4>Required Browser Features</h4>
      <ul className="requirements-list">
        <li className="required">
          <span className="icon">✓</span>
          <strong>WebAssembly:</strong> Required for running the game engine
        </li>
        <li className="required">
          <span className="icon">✓</span>
          <strong>IndexedDB:</strong> Required for storing WAD files and saves
        </li>
      </ul>
    </div>

    <div className="requirements-section">
      <h4>Recommended Features</h4>
      <ul className="requirements-list">
        <li className="recommended">
          <span className="icon">○</span>
          <strong>WebGL:</strong> For hardware-accelerated rendering
        </li>
        <li className="recommended">
          <span className="icon">○</span>
          <strong>Web Audio API:</strong> For sound and music
        </li>
        <li className="recommended">
          <span className="icon">○</span>
          <strong>Fullscreen API:</strong> For immersive fullscreen mode
        </li>
        <li className="recommended">
          <span className="icon">○</span>
          <strong>Pointer Lock:</strong> For better mouse control
        </li>
        <li className="recommended">
          <span className="icon">○</span>
          <strong>Gamepad API:</strong> For controller support
        </li>
      </ul>
    </div>

    <div className="requirements-section">
      <h4>Supported Browsers</h4>
      <table className="browser-support-table">
        <thead>
          <tr>
            <th>Browser</th>
            <th>Minimum Version</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Chrome</td>
            <td>90+</td>
            <td className="status-full">✓ Full Support</td>
          </tr>
          <tr>
            <td>Firefox</td>
            <td>88+</td>
            <td className="status-full">✓ Full Support</td>
          </tr>
          <tr>
            <td>Edge</td>
            <td>90+</td>
            <td className="status-full">✓ Full Support</td>
          </tr>
          <tr>
            <td>Safari</td>
            <td>15+</td>
            <td className="status-partial">○ Partial Support</td>
          </tr>
          <tr>
            <td>Mobile Browsers</td>
            <td>Recent</td>
            <td className="status-partial">○ With Touch Controls</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div className="requirements-section">
      <h4>Hardware Recommendations</h4>
      <ul>
        <li><strong>CPU:</strong> Modern dual-core processor or better</li>
        <li><strong>RAM:</strong> 2GB minimum, 4GB+ recommended</li>
        <li><strong>Storage:</strong> 100MB+ free browser storage</li>
        <li><strong>GPU:</strong> WebGL-capable graphics (most modern devices)</li>
        <li><strong>Display:</strong> 800x600 minimum resolution</li>
      </ul>
    </div>
  </div>
);

const LegalWADsHelp: React.FC = () => (
  <div className="help-section">
    <h3>Legal WAD Sources</h3>

    <div className="legal-section">
      <h4>⚠️ Important Legal Information</h4>
      <p className="warning">
        Original DOOM IWAD files are copyrighted by id Software and ZeniMax Media.
        You must own a legal copy of DOOM to use the original IWAD files.
      </p>
    </div>

    <div className="legal-section">
      <h4>Free Legal Alternatives</h4>
      
      <div className="wad-source">
        <h5>🎮 Freedoom</h5>
        <p>
          Freedoom is a completely free and legal replacement for DOOM IWADs.
          It provides compatible game assets under a free license.
        </p>
        <ul>
          <li><strong>Website:</strong> <a href="https://freedoom.github.io/" target="_blank" rel="noopener noreferrer">freedoom.github.io</a></li>
          <li><strong>License:</strong> BSD License (free and open source)</li>
          <li><strong>Files:</strong> freedoom1.wad, freedoom2.wad</li>
          <li><strong>Compatibility:</strong> Works with most DOOM PWADs</li>
        </ul>
      </div>

      <div className="wad-source">
        <h5>🎮 Shareware DOOM</h5>
        <p>
          The original DOOM shareware episode (Episode 1) is legally free to distribute.
        </p>
        <ul>
          <li><strong>Content:</strong> 9 levels (Episode 1: Knee-Deep in the Dead)</li>
          <li><strong>File:</strong> doom1.wad</li>
          <li><strong>Status:</strong> Officially released as freeware</li>
        </ul>
      </div>
    </div>

    <div className="legal-section">
      <h4>Commercial IWAD Files</h4>
      <p>
        If you want to play the full versions of DOOM, you can purchase them from:
      </p>
      <ul>
        <li><strong>Steam:</strong> DOOM (1993), DOOM II, Final DOOM</li>
        <li><strong>GOG.com:</strong> DRM-free versions</li>
        <li><strong>Bethesda.net:</strong> Official Bethesda store</li>
      </ul>
      <p>
        After purchasing, you can extract the IWAD files and use them with Dwasm.
      </p>
    </div>

    <div className="legal-section">
      <h4>PWADs (Mods)</h4>
      <p>
        Many PWAD mods are created by the community and released for free:
      </p>
      <ul>
        <li><strong>Doomworld:</strong> Large collection of mods and maps</li>
        <li><strong>idgames Archive:</strong> Official DOOM mod archive</li>
        <li><strong>ModDB:</strong> Modern DOOM modifications</li>
      </ul>
      <p className="note">
        Always check the license and terms of any PWAD before downloading.
        Most community WADs are free for personal use.
      </p>
    </div>

    <div className="legal-section">
      <h4>Compliance Guidance</h4>
      <ul>
        <li>✓ Do use Freedoom for a completely free experience</li>
        <li>✓ Do purchase official DOOM games from legitimate stores</li>
        <li>✓ Do respect creator licenses for community mods</li>
        <li>✗ Don't distribute copyrighted IWAD files</li>
        <li>✗ Don't use pirated game files</li>
        <li>✗ Don't modify and redistribute commercial WADs without permission</li>
      </ul>
    </div>
  </div>
);

const TroubleshootingHelp: React.FC = () => (
  <div className="help-section">
    <h3>Troubleshooting</h3>

    <div className="trouble-section">
      <h4>Game Won't Load</h4>
      <ul className="solution-list">
        <li>Ensure your browser supports WebAssembly (check requirements)</li>
        <li>Clear your browser cache and reload the page</li>
        <li>Disable browser extensions that might interfere</li>
        <li>Try a different browser (Chrome or Firefox recommended)</li>
        <li>Check the browser console (F12) for error messages</li>
      </ul>
    </div>

    <div className="trouble-section">
      <h4>Poor Performance / Low FPS</h4>
      <ul className="solution-list">
        <li>Lower the graphics quality settings</li>
        <li>Close other browser tabs and applications</li>
        <li>Disable browser extensions temporarily</li>
        <li>Ensure hardware acceleration is enabled in browser settings</li>
        <li>Try software rendering mode if WebGL has issues</li>
        <li>On mobile, close background apps to free up memory</li>
      </ul>
    </div>

    <div className="trouble-section">
      <h4>No Sound or Audio Issues</h4>
      <ul className="solution-list">
        <li>Check that audio is enabled in the audio settings</li>
        <li>Ensure your browser isn't muting the site</li>
        <li>Try different music synthesis modes (OPL2, Timidity, Native)</li>
        <li>Click anywhere on the page to resume audio context (browser requirement)</li>
        <li>Check system volume and browser volume settings</li>
      </ul>
    </div>

    <div className="trouble-section">
      <h4>WAD File Won't Upload</h4>
      <ul className="solution-list">
        <li>Ensure the file is a valid WAD file (not compressed)</li>
        <li>Check that the file isn't corrupted</li>
        <li>Make sure the file is under 100MB</li>
        <li>Verify you have enough browser storage space</li>
        <li>Try re-downloading the WAD file</li>
        <li>Extract compressed files (.zip, .7z) before uploading</li>
      </ul>
    </div>

    <div className="trouble-section">
      <h4>Storage Full</h4>
      <ul className="solution-list">
        <li>Delete unused WAD files from the Upload tab</li>
        <li>Remove old save games you no longer need</li>
        <li>Clear browser data for other websites</li>
        <li>Request persistent storage to prevent automatic clearing</li>
        <li>Check storage breakdown in the Storage Management section</li>
      </ul>
    </div>

    <div className="trouble-section">
      <h4>Gamepad Not Working</h4>
      <ul className="solution-list">
        <li>Ensure your browser supports the Gamepad API</li>
        <li>Connect your gamepad before starting the game</li>
        <li>Press a button on the gamepad to activate it</li>
        <li>Try a different USB port or reconnecting the gamepad</li>
        <li>Check if the gamepad works in other applications</li>
      </ul>
    </div>

    <div className="trouble-section">
      <h4>Touch Controls Not Appearing (Mobile)</h4>
      <ul className="solution-list">
        <li>Make sure you're using a touch-enabled device</li>
        <li>Enable touch controls in the game settings</li>
        <li>Try rotating your device to refresh the display</li>
        <li>Reload the page if controls don't appear</li>
      </ul>
    </div>

    <div className="trouble-section">
      <h4>Still Having Issues?</h4>
      <p>
        If you're still experiencing problems:
      </p>
      <ul>
        <li>Check the browser console (F12) for detailed error messages</li>
        <li>Try a clean browser profile without extensions</li>
        <li>Ensure your browser and operating system are up to date</li>
        <li>Test on a different device or browser to isolate the issue</li>
        <li>Review the browser compatibility information</li>
      </ul>
    </div>
  </div>
);
