import React from 'react';
import { checkBrowserCompatibility, getUnsupportedFeatureMessage } from '@/utils/browserDetection';
import { getBrowserCompatibilityGuidance } from '@/utils/errorMessages';
import type { BrowserCompatibility } from '@/types';

interface BrowserWarningProps {
  compatibility: BrowserCompatibility;
  onDismiss?: () => void;
}

export const BrowserWarning: React.FC<BrowserWarningProps> = ({ compatibility, onDismiss }) => {
  if (compatibility.supported && compatibility.warnings.length === 0) {
    return null;
  }

  const unsupportedMessage = getUnsupportedFeatureMessage(compatibility.features);
  
  // Get detailed guidance for missing features
  const getMissingCriticalFeatures = () => {
    const missing: string[] = [];
    if (!compatibility.features.webAssembly) missing.push('webAssembly');
    if (!compatibility.features.indexedDB) missing.push('indexedDB');
    return missing;
  };

  const missingCritical = getMissingCriticalFeatures();
  
  // Get browser upgrade suggestion
  const getBrowserUpgradeSuggestion = () => {
    const { browserName, browserVersion } = compatibility;
    const version = parseInt(browserVersion);

    const minimumVersions: Record<string, number> = {
      'Chrome': 90,
      'Firefox': 88,
      'Edge': 90,
      'Safari': 15,
    };

    if (browserName in minimumVersions) {
      const minVersion = minimumVersions[browserName];
      if (version < minVersion) {
        return {
          needsUpgrade: true,
          current: version,
          minimum: minVersion,
          downloadUrl: getDownloadUrl(browserName),
        };
      }
    }

    if (browserName === 'Internet Explorer') {
      return {
        needsUpgrade: true,
        current: version,
        minimum: 0,
        downloadUrl: 'https://www.microsoft.com/edge',
        message: 'Internet Explorer is no longer supported. Please switch to Microsoft Edge.',
      };
    }

    return null;
  };

  const getDownloadUrl = (browserName: string): string => {
    const urls: Record<string, string> = {
      'Chrome': 'https://www.google.com/chrome/',
      'Firefox': 'https://www.mozilla.org/firefox/',
      'Edge': 'https://www.microsoft.com/edge',
      'Safari': 'https://support.apple.com/downloads/safari',
    };
    return urls[browserName] || '';
  };

  const upgradeSuggestion = getBrowserUpgradeSuggestion();

  return (
    <div className={`browser-warning ${compatibility.supported ? 'warning' : 'error'}`}>
      <div className="warning-header">
        <svg className="warning-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h3>
          {compatibility.supported 
            ? 'Browser Compatibility Warning' 
            : 'Unsupported Browser'}
        </h3>
        {onDismiss && compatibility.supported && (
          <button className="btn-close" onClick={onDismiss}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="warning-content">
        <p className="browser-info">
          Detected: {compatibility.browserName} {compatibility.browserVersion}
        </p>

        {upgradeSuggestion && upgradeSuggestion.needsUpgrade && (
          <div className="upgrade-suggestion">
            <h4>⬆️ Browser Upgrade Available</h4>
            {upgradeSuggestion.message ? (
              <p>{upgradeSuggestion.message}</p>
            ) : (
              <p>
                Your browser version ({upgradeSuggestion.current}) is below the recommended 
                minimum ({upgradeSuggestion.minimum}+). Please update for the best experience.
              </p>
            )}
            {upgradeSuggestion.downloadUrl && (
              <a 
                href={upgradeSuggestion.downloadUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-upgrade"
              >
                Download Latest Version
              </a>
            )}
          </div>
        )}

        {!compatibility.supported && unsupportedMessage && (
          <p className="error-message">{unsupportedMessage}</p>
        )}

        {compatibility.warnings.length > 0 && (
          <div className="warning-list">
            <h4>Issues Detected:</h4>
            <ul>
              {compatibility.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        {missingCritical.length > 0 && (
          <div className="critical-features">
            <h4>⚠️ Missing Critical Features:</h4>
            {missingCritical.map((feature) => {
              const guidance = getBrowserCompatibilityGuidance(feature);
              return (
                <div key={feature} className="feature-guidance">
                  <h5>{guidance.title}</h5>
                  <p>{guidance.message}</p>
                  {guidance.suggestions.length > 0 && (
                    <ul>
                      {guidance.suggestions.slice(0, 2).map((suggestion, i) => (
                        <li key={i}>{suggestion}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!compatibility.supported ? (
          <div className="recommendation">
            <h4>Recommended Browsers:</h4>
            <ul>
              <li>Google Chrome 90+ (<a href="https://www.google.com/chrome/" target="_blank" rel="noopener noreferrer">Download</a>)</li>
              <li>Mozilla Firefox 88+ (<a href="https://www.mozilla.org/firefox/" target="_blank" rel="noopener noreferrer">Download</a>)</li>
              <li>Microsoft Edge 90+ (<a href="https://www.microsoft.com/edge" target="_blank" rel="noopener noreferrer">Download</a>)</li>
              <li>Safari 15+ (macOS)</li>
            </ul>
          </div>
        ) : (
          <p className="proceed-anyway">
            You can continue, but some features may not work correctly.
          </p>
        )}
      </div>

      <div className="feature-support">
        <h4>Feature Support:</h4>
        <div className="feature-grid">
          <FeatureItem 
            name="WebAssembly" 
            supported={compatibility.features.webAssembly} 
            critical 
          />
          <FeatureItem 
            name="IndexedDB" 
            supported={compatibility.features.indexedDB} 
            critical 
          />
          <FeatureItem 
            name="WebGL" 
            supported={compatibility.features.webGL} 
          />
          <FeatureItem 
            name="Web Audio" 
            supported={compatibility.features.webAudio} 
          />
          <FeatureItem 
            name="Fullscreen" 
            supported={compatibility.features.fullscreen} 
          />
          <FeatureItem 
            name="Pointer Lock" 
            supported={compatibility.features.pointerLock} 
          />
        </div>
      </div>
    </div>
  );
};

interface FeatureItemProps {
  name: string;
  supported: boolean;
  critical?: boolean;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ name, supported, critical }) => (
  <div className={`feature-item ${supported ? 'supported' : 'unsupported'}`}>
    {supported ? (
      <svg className="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ) : (
      <svg className="icon-x" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    )}
    <span>
      {name}
      {critical && !supported && <span className="critical"> (Required)</span>}
    </span>
  </div>
);
