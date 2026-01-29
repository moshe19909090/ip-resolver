import React from 'react';
import type { HistoryEntry } from '../../types';
import { HistoryItem } from '../HistoryItem';
import './HistoryList.scss';

interface HistoryListProps {
  history: HistoryEntry[];
}

/**
 * Component displaying the list of resolved domains history
 */
export const HistoryList: React.FC<HistoryListProps> = ({ history }) => {
  return (
    <section className="section">
      <h2 className="section-title">Resolved Domains History</h2>
      {history.length === 0 ? (
        <div className="history-empty">
          No domains resolved yet. Resolve a domain to see it here.
        </div>
      ) : (
        <ul className="history-list">
          {history.map((entry, index) => (
            <HistoryItem key={`${entry.domain}-${entry.timestamp}-${index}`} entry={entry} />
          ))}
        </ul>
      )}
    </section>
  );
};
