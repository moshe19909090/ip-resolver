import { useState, useEffect } from 'react';
import { fetchIpAddresses } from './services/api';
import type { IpAddresses, ResolvedDomain, HistoryEntry } from './types';
import { Header } from './components/Header';
import { IpAddresses as IpAddressesComponent } from './components/IpAddresses';
import { DomainResolver } from './components/DomainResolver';
import { HistoryList } from './components/HistoryList';
import './App.scss';

/**
 * Main App Component
 * 
 * Design decisions:
 * - Using React hooks (useState, useEffect) for state management - simple and sufficient
 * - History is stored in component state (no external state management needed)
 * - Duplicate domains are allowed - each resolution creates a new entry with timestamp
 *   This allows tracking resolution history over time (same domain might resolve to different IPs)
 * - Loading states are managed per operation (IP fetch, domain resolve)
 * - Error states are shown inline with user-friendly messages
 */
function App() {
  // State for IP addresses
  const [ipAddresses, setIpAddresses] = useState<IpAddresses | null>(null);
  const [ipLoading, setIpLoading] = useState<boolean>(true);
  const [ipError, setIpError] = useState<string | null>(null);

  // State for resolution history
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  /**
   * Fetch IP addresses on component mount
   */
  useEffect(() => {
    const loadIpAddresses = async () => {
      try {
        setIpLoading(true);
        setIpError(null);
        const data = await fetchIpAddresses();
        setIpAddresses(data);
      } catch (error) {
        console.error('Error fetching IP addresses:', error);
        setIpError(
          error instanceof Error
            ? error.message
            : 'Failed to fetch IP addresses. Please try again later.'
        );
      } finally {
        setIpLoading(false);
      }
    };

    loadIpAddresses();
  }, []);

  /**
   * Handle successful domain resolution
   */
  const handleDomainResolved = (resolved: ResolvedDomain) => {
    // Add to history with timestamp
    // Design decision: Allow duplicates - each resolution is a separate entry
    // This allows tracking if a domain's IP changes over time
    const historyEntry: HistoryEntry = {
      ...resolved,
      timestamp: new Date().toLocaleString(),
    };

    setHistory((prev) => [historyEntry, ...prev]); // Add to beginning of list
  };

  return (
    <div className="container">
      <Header />
      <IpAddressesComponent
        ipAddresses={ipAddresses}
        loading={ipLoading}
        error={ipError}
      />
      <DomainResolver onResolve={handleDomainResolved} />
      <HistoryList history={history} />
    </div>
  );
}

export default App;
