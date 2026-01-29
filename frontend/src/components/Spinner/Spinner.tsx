import React from 'react';
import './Spinner.scss';

interface SpinnerProps {
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

/**
 * Reusable loading spinner component
 */
export const Spinner: React.FC<SpinnerProps> = ({ size = 'medium', className = '' }) => {
  return <span className={`spinner spinner--${size} ${className}`}></span>;
};
