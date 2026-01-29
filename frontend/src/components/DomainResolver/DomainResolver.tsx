import React, { useState, FormEvent } from 'react';
import { resolveDomain } from '../../services/api';
import type { ResolvedDomain } from '../../types';
import { Spinner } from '../Spinner';
import { ErrorMessage } from '../ErrorMessage';
import './DomainResolver.scss';

interface DomainResolverProps {
  onResolve: (resolved: ResolvedDomain) => void;
}

/**
 * Component for resolving domain names to IP addresses
 */
export const DomainResolver: React.FC<DomainResolverProps> = ({ onResolve }) => {
  const [domainInput, setDomainInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!domainInput.trim()) {
      setError('Please enter a domain name');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const resolved = await resolveDomain(domainInput);
      onResolve(resolved);
      setDomainInput(''); // Clear input on success
    } catch (err) {
      console.error('Error resolving domain:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to resolve domain. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <h2 className="section-title">Resolve Domain</h2>
      <form onSubmit={handleSubmit} className="form">
        <input
          type="text"
          className="form-input"
          placeholder="Enter domain name (e.g., example.com)"
          value={domainInput}
          onChange={(e) => setDomainInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="form-button"
          disabled={loading || !domainInput.trim()}
        >
          {loading ? (
            <>
              <Spinner />
              Resolving...
            </>
          ) : (
            'Resolve'
          )}
        </button>
      </form>
      {error && <ErrorMessage message={error} />}
    </section>
  );
};
