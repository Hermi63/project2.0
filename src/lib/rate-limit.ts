// Простой rate limiter в памяти (для serverless — достаточно для MVP)
const requests = new Map<string, { count: number; resetAt: number }>();

const MAX_REQUESTS = 10; // запросов
const WINDOW_MS = 60 * 1000; // за 1 минуту

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = requests.get(ip);

  // Очистка устаревших записей (не даём Map расти бесконечно)
  if (requests.size > 10000) {
    for (const [key, val] of requests) {
      if (val.resetAt < now) requests.delete(key);
    }
  }

  if (!entry || entry.resetAt < now) {
    requests.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS - 1 };
  }

  if (entry.count >= MAX_REQUESTS) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: MAX_REQUESTS - entry.count };
}
