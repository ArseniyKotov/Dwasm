import React from 'react';
import { ErrorGuidance } from '@/utils/errorMessages';

interface ErrorDisplayProps {
  guidance: ErrorGuidance;
  onDismiss?: () => void;
  onHelp?: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ 
  guidance, 
  onDismiss,
  onHelp 
}) => {
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '❓';
    }
  };

  const getSeverityClass = (severity: string) => {
    return `error-display severity-${severity}`;
  };

  return (
    <div className={getSeverityClass(guidance.severity)}>
      <div className="error-header">
        <span className="error-icon">{getSeverityIcon(guidance.severity)}</span>
        <h3>{guidance.title}</h3>
        {onDismiss && (
          <button className="close-button" onClick={onDismiss} aria-label="Dismiss">
            ×
          </button>
        )}
      </div>

      <div className="error-body">
        <p className="error-message">{guidance.message}</p>

        {guidance.suggestions && guidance.suggestions.length > 0 && (
          <div className="error-suggestions">
            <h4>Suggestions:</h4>
            <ul>
              {guidance.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="error-actions">
          {guidance.helpUrl && onHelp && (
            <button className="btn-help" onClick={onHelp}>
              More Help
            </button>
          )}
          {onDismiss && (
            <button className="btn-dismiss" onClick={onDismiss}>
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
