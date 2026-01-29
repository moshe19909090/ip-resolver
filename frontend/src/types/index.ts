/**
 * Shared TypeScript interfaces and types
 */

export interface IpAddresses {
  publicIp: string;
  internalIp: string;
}

export interface ResolvedDomain {
  domain: string;
  ip: string;
}

export interface HistoryEntry extends ResolvedDomain {
  timestamp: string;
}
