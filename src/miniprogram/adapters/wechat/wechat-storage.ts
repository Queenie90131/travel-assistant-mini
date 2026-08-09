import type { KeyValueStorage } from '../../ports/key-value-storage';

interface WechatStorageApi {
  getStorageSync(key: string): unknown;
  setStorageSync(key: string, value: string): void;
  removeStorageSync(key: string): void;
}

export class WechatStorage implements KeyValueStorage {
  public constructor(private readonly api: WechatStorageApi) {}

  public get(key: string): string | undefined {
    const value = this.api.getStorageSync(key);
    return typeof value === 'string' ? value : undefined;
  }

  public set(key: string, value: string): void {
    this.api.setStorageSync(key, value);
  }

  public remove(key: string): void {
    this.api.removeStorageSync(key);
  }
}
