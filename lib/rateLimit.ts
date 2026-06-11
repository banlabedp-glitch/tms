const requests = new Map();

export function rateLimit(ip: string) {
  const now = Date.now();
  const windowMs = 60 * 1000;

  if (!requests.has(ip)) {
    requests.set(ip, []);
  }

  const timestamps = requests
  .get(ip)
  .filter((ts: number) => now - ts < windowMs);
  timestamps.push(now);

  requests.set(ip, timestamps);

  if (timestamps.length > 20) {
    return false;
  }

  return true;
}
