import express, { Request, Response } from 'express';
import cors from 'cors';
import { networkInterfaces } from 'os';
import { lookup } from 'dns/promises';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 4000;

// Enable CORS for local development
// In production, you'd want to restrict this to your frontend domain
app.use(cors());
app.use(express.json());

/**
 * GET /api/ip
 * Returns the current host's public and internal IP addresses
 * 
 * Design decision: Using ipify.org as external service for public IP
 * Alternative: Could use other services like ip-api.com, icanhazip.com
 * Internal IP uses Node's os.networkInterfaces() to find the first non-internal IPv4 address
 */
app.get('/api/ip', async (req: Request, res: Response) => {
  try {
    // Fetch public IP from external service
    // Using ipify.org - simple, reliable, no auth required
    const publicIpResponse = await axios.get('https://api.ipify.org?format=json', {
      timeout: 5000, // 5 second timeout
    });
    const publicIp = publicIpResponse.data.ip;

    // Get internal IP from network interfaces
    // Strategy: Find first non-loopback IPv4 address
    // This typically returns the primary network interface's IP
    const interfaces = networkInterfaces();
    let internalIp = 'Not available';

    for (const interfaceName in interfaces) {
      const addresses = interfaces[interfaceName];
      if (!addresses) continue;

      for (const addr of addresses) {
        // Skip internal (loopback) and IPv6 addresses
        if (addr.family === 'IPv4' && !addr.internal) {
          internalIp = addr.address;
          break;
        }
      }
      if (internalIp !== 'Not available') break;
    }

    res.json({
      publicIp,
      internalIp,
    });
  } catch (error) {
    console.error('Error fetching IP addresses:', error);
    res.status(500).json({
      error: 'Failed to fetch IP addresses',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/resolve
 * Resolves a domain name to an IP address
 * 
 * Request body: { domain: string }
 * Response: { domain: string, ip: string }
 * 
 * Design decisions:
 * - Using Node's dns.lookup() which respects /etc/hosts and system DNS
 * - Validates domain format (basic check for non-empty, trimmed string)
 * - Returns 400 for invalid input, 500 for DNS resolution failures
 * - Uses IPv4 by default (family: 4)
 */
app.post('/api/resolve', async (req: Request, res: Response) => {
  try {
    const { domain } = req.body;

    // Validation: Check if domain is provided and is a non-empty string
    if (!domain || typeof domain !== 'string') {
      return res.status(400).json({
        error: 'Domain is required',
        message: 'Please provide a valid domain name',
      });
    }

    // Trim whitespace and validate basic format
    const trimmedDomain = domain.trim();
    if (trimmedDomain.length === 0) {
      return res.status(400).json({
        error: 'Invalid domain',
        message: 'Domain cannot be empty',
      });
    }

    // Basic domain format validation
    // Simple check: should contain at least one dot and valid characters
    // More strict validation could use regex, but this keeps it simple
    if (!/^[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}$/.test(trimmedDomain)) {
      return res.status(400).json({
        error: 'Invalid domain format',
        message: 'Please provide a valid domain name (e.g., example.com)',
      });
    }

    // Resolve domain to IP using Node's DNS module
    // Using lookup() which respects system DNS configuration
    // family: 4 forces IPv4 resolution
    try {
      const { address } = await lookup(trimmedDomain, { family: 4 });
      res.json({
        domain: trimmedDomain,
        ip: address,
      });
    } catch (dnsError: any) {
      // DNS resolution failed
      console.error('DNS resolution error:', dnsError);
      res.status(500).json({
        error: 'DNS resolution failed',
        message: dnsError.code === 'ENOTFOUND' 
          ? `Domain "${trimmedDomain}" not found`
          : `Failed to resolve "${trimmedDomain}": ${dnsError.message}`,
      });
    }
  } catch (error) {
    console.error('Error resolving domain:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Health check endpoint (useful for Docker health checks)
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
