import React from 'react';
import type { HistoryEntry } from '../../types';
import './HistoryItem.scss';

interface HistoryItemProps {
  entry: HistoryEntry;
}

/**
 * Component displaying a single history entry
 */
export const HistoryItem: React.FC<HistoryItemProps> = ({ entry }) => {
  return (
    <li className="history-item">
      <div>
        <div className="history-domain">{entry.domain}</div>
        <div className="history-timestamp">{entry.timestamp}</div>
      </div>
      <div className="history-ip">{entry.ip}</div>
    </li>
  );
};
