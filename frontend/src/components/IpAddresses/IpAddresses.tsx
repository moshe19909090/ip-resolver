import React from 'react';
import type { IpAddresses as IpAddressesType } from '../../types';
import { Spinner } from '../Spinner';
import { ErrorMessage } from '../ErrorMessage';
import './IpAddresses.scss';

interface IpAddressesProps {
  ipAddresses: IpAddressesType | null;
  loading: boolean;
  error: string | null;
}

/**
 * Component displaying the current host's public and internal IP addresses
 */
export const IpAddresses: React.FC<IpAddressesProps> = ({ ipAddresses, loading, error }) => {
  return (
    <section className="section">
      <h2 className="section-title">My IP Addresses</h2>
      {loading ? (
        <div className="loading">
          <Spinner />
          Loading IP addresses...
        </div>
      ) : error ? (
        <ErrorMessage message={error} />
      ) : ipAddresses ? (
        <div className="ip-display">
          <div className="ip-item">
            <span className="ip-label">Public IP:</span>
            <span className="ip-value">{ipAddresses.publicIp}</span>
          </div>
          <div className="ip-item">
            <span className="ip-label">Internal IP:</span>
            <span className="ip-value">{ipAddresses.internalIp}</span>
          </div>
        </div>
      ) : null}
    </section>
  );
};
