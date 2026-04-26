type CacheEntry<T> = {
  value: T;
  expiry: number;
};

class Cache {
  private store = new Map<string, CacheEntry<any>>();

  set<T>(key: string, value: T, ttlMs = 60000) {
    const expiry = Date.now() + ttlMs;
    this.store.set(key, { value, expiry });
  }

  get<T>(key: string): T | null {
    const entry = this.store.get(key);

    if (!entry) return null;

    if (Date.now() > entry.expiry) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  delete(key: string) {
    this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }
}

export const cache = new Cache();
