import React from 'react';
import './ErrorMessage.scss';

interface ErrorMessageProps {
  message: string;
  className?: string;
}

/**
 * Reusable error message component
 */
export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, className = '' }) => {
  return <div className={`error-message ${className}`}>{message}</div>;
};
