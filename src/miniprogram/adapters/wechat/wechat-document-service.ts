import type { DocumentService } from '../../ports/document-service';

interface WechatDocumentApi {
  openDocument?: (options: {
    filePath: string;
    showMenu?: boolean;
    success?: (result: { errMsg: string }) => void;
    fail?: (error: { errMsg: string }) => void;
  }) => void;
}

export class WechatDocumentService implements DocumentService {
  public constructor(private readonly api: WechatDocumentApi) {}

  public async open(path: string): Promise<{ ok: true } | { ok: false; reason: string }> {
    if (!this.api.openDocument) return { ok: false, reason: 'unsupported' };
    return new Promise((resolve) => {
      this.api.openDocument?.({
        filePath: path,
        showMenu: true,
        success: () => resolve({ ok: true }),
        fail: (error) => resolve({ ok: false, reason: error.errMsg || 'unavailable' }),
      });
    });
  }
}
