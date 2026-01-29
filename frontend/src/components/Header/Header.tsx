import React from 'react';
import './Header.scss';

/**
 * Header component displaying the application title and description
 */
export const Header: React.FC = () => {
  return (
    <header className="header">
      <h1>IP Resolver</h1>
      <p>Resolve domain names to IP addresses</p>
    </header>
  );
};
