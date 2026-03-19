// Простой rate limiter в памяти (для serverless — достаточно для MVP)
const requests = new Map<string, { count: number; resetAt: number }>();

const MAX_REQUESTS = 10; // запросов
const WINDOW_MS = 60 * 1000; // за 1 минуту
const MAX_MAP_SIZE = 200; // максимум записей в Map

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = requests.get(ip);

  // Чистим устаревшие записи при превышении лимита
  if (requests.size > MAX_MAP_SIZE) {
    for (const [key, val] of requests) {
      if (val.resetAt < now) requests.delete(key);
    }
    // Если всё ещё много — удаляем самые старые
    if (requests.size > MAX_MAP_SIZE) {
      const toDelete = requests.size - MAX_MAP_SIZE;
      let deleted = 0;
      for (const key of requests.keys()) {
        if (deleted >= toDelete) break;
        requests.delete(key);
        deleted++;
      }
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
