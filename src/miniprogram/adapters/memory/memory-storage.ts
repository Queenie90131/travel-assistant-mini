import type { KeyValueStorage } from '../../ports/key-value-storage';

export class MemoryStorage implements KeyValueStorage {
  private readonly values = new Map<string, string>();

  public get(key: string): string | undefined {
    return this.values.get(key);
  }

  public set(key: string, value: string): void {
    this.values.set(key, value);
  }

  public remove(key: string): void {
    this.values.delete(key);
  }
}
