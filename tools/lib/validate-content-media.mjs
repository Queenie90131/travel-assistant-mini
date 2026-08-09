import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';

function issue(code, path, message) {
  return { code, path, message };
}

export async function validateContentMedia(tripPackage, mediaManifest, packageRoot) {
  const issues = [];
  const expectedPrefix = `/assets/trips/${tripPackage.manifest.tripId}/`;
  const items = mediaManifest?.items ?? {};

  for (const [nodeId, node] of Object.entries(tripPackage.nodes)) {
    if (node.kind === 'transport') continue;
    for (const [mediaIndex, media] of node.heroMedia.entries()) {
      const mediaPath = `nodes.${nodeId}.heroMedia.${mediaIndex}`;
      if (typeof media.localPath !== 'string' || !media.localPath.startsWith(expectedPrefix)) {
        issues.push(issue('MEDIA_OWNER_MISMATCH', `${mediaPath}.localPath`, 'Hero media must belong to the selected trip package.'));
        continue;
      }
      const filename = basename(media.localPath);
      const manifestItem = items[filename];
      if (!manifestItem || !manifestItem.nodeIds?.includes(nodeId)) {
        issues.push(issue('MEDIA_OWNER_MISMATCH', mediaPath, 'Media manifest must assign the file to this node.'));
        continue;
      }
      let file;
      try {
        file = await readFile(resolve(packageRoot, 'assets', filename));
      } catch {
        issues.push(issue('MEDIA_FILE_MISSING', mediaPath, `Missing content asset: ${filename}`));
        continue;
      }
      const checksum = createHash('sha256').update(file).digest('hex');
      if (checksum !== media.checksum || checksum !== manifestItem.sha256) {
        issues.push(issue('MEDIA_CHECKSUM_MISMATCH', mediaPath, `Checksum mismatch: ${filename}`));
      }
      if (manifestItem.sourceUrl !== media.sourceUrl) {
        issues.push(issue('MEDIA_SOURCE_MISMATCH', `${mediaPath}.sourceUrl`, `Source mismatch: ${filename}`));
      }
    }
  }
  return issues;
}
