/**
 * API service for making HTTP requests to the backend
 */

import type { IpAddresses, ResolvedDomain } from '../types';

// API base URL - defaults to relative path (works with proxy in dev, or same origin in prod)
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * Fetch current host's public and internal IP addresses
 */
export const fetchIpAddresses = async (): Promise<IpAddresses> => {
  const response = await fetch(`${API_BASE_URL}/api/ip`);

  if (!response.ok) {
    throw new Error(`Failed to fetch IP addresses: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Resolve a domain name to an IP address
 */
export const resolveDomain = async (domain: string): Promise<ResolvedDomain> => {
  const response = await fetch(`${API_BASE_URL}/api/resolve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ domain: domain.trim() }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'Failed to resolve domain');
  }

  return data;
};
