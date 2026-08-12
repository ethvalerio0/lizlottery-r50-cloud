'use strict';

const dns = require('dns').promises;
const net = require('net');

function ipv4ToInt(ip) {
  return ip.split('.').reduce((acc, part) => ((acc << 8) + Number(part)) >>> 0, 0);
}

function inV4Range(ip, start, end) {
  const value = ipv4ToInt(ip);
  return value >= ipv4ToInt(start) && value <= ipv4ToInt(end);
}

function isPrivateIpv4(ip) {
  return (
    inV4Range(ip, '0.0.0.0', '0.255.255.255') ||
    inV4Range(ip, '10.0.0.0', '10.255.255.255') ||
    inV4Range(ip, '100.64.0.0', '100.127.255.255') ||
    inV4Range(ip, '127.0.0.0', '127.255.255.255') ||
    inV4Range(ip, '169.254.0.0', '169.254.255.255') ||
    inV4Range(ip, '172.16.0.0', '172.31.255.255') ||
    inV4Range(ip, '192.0.0.0', '192.0.0.255') ||
    inV4Range(ip, '192.0.2.0', '192.0.2.255') ||
    inV4Range(ip, '192.168.0.0', '192.168.255.255') ||
    inV4Range(ip, '198.18.0.0', '198.19.255.255') ||
    inV4Range(ip, '198.51.100.0', '198.51.100.255') ||
    inV4Range(ip, '203.0.113.0', '203.0.113.255') ||
    inV4Range(ip, '224.0.0.0', '255.255.255.255')
  );
}

function isPrivateIpv6(ip) {
  const normalized = String(ip || '').toLowerCase().split('%')[0];
  if (!normalized) return true;
  if (normalized === '::' || normalized === '::1') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
  if (/^fe[89ab]/.test(normalized)) return true;
  if (normalized.startsWith('ff')) return true;
  if (normalized.startsWith('2001:db8:')) return true;
  if (normalized.startsWith('::ffff:')) {
    const mapped = normalized.slice(7);
    if (net.isIP(mapped) === 4) return isPrivateIpv4(mapped);
  }
  return false;
}

function isPrivateIp(ip) {
  const kind = net.isIP(ip);
  if (kind === 4) return isPrivateIpv4(ip);
  if (kind === 6) return isPrivateIpv6(ip);
  return true;
}

async function resolvePublicHost(hostname, resolver = dns.lookup) {
  const host = String(hostname || '').trim().toLowerCase();
  if (!host) throw new Error('URL_HOST_REQUIRED');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) {
    throw new Error('URL_HOST_PRIVATE');
  }

  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('URL_IP_PRIVATE');
    return [{ address: host, family: net.isIP(host) }];
  }

  const answers = await resolver(host, { all: true, verbatim: true });
  if (!Array.isArray(answers) || !answers.length) throw new Error('URL_DNS_EMPTY');

  for (const answer of answers) {
    if (!answer?.address || isPrivateIp(answer.address)) {
      throw new Error(`URL_DNS_PRIVATE:${answer?.address || 'unknown'}`);
    }
  }
  return answers;
}

async function assertPublicHttpUrl(value, options = {}) {
  let parsed;
  try {
    parsed = new URL(String(value || '').trim());
  } catch {
    throw new Error('URL_INVALID');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('URL_PROTOCOL_NOT_ALLOWED');
  if (parsed.username || parsed.password) throw new Error('URL_CREDENTIALS_NOT_ALLOWED');
  if (!parsed.hostname) throw new Error('URL_HOST_REQUIRED');

  await resolvePublicHost(parsed.hostname, options.resolver || dns.lookup);
  return parsed;
}

module.exports = {
  isPrivateIpv4,
  isPrivateIpv6,
  isPrivateIp,
  resolvePublicHost,
  assertPublicHttpUrl
};
