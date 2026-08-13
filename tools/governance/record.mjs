#!/usr/bin/env node

import {
  VALID_EVIDENCE_STATUSES,
  VALID_STAGES,
  appendEvidenceRecord,
  createEvidenceRecord,
  emit,
  ensureEvidencePath,
  getRequiredOption,
  getRoot,
  parseOptions,
} from './workflow.mjs';

try {
  const options = parseOptions(process.argv.slice(2));
  const root = getRoot(options);
  const stage = getRequiredOption(options, 'stage');
  const status = getRequiredOption(options, 'status');
  if (!VALID_STAGES.has(stage)) throw new Error(`--stage 必须是以下之一：${[...VALID_STAGES].join('、')}`);
  if (!VALID_EVIDENCE_STATUSES.has(status)) throw new Error(`--status 必须是以下之一：${[...VALID_EVIDENCE_STATUSES].join('、')}`);

  const fields = {
    stage,
    status,
    summary: getRequiredOption(options, 'summary'),
    evidence: ensureEvidencePath(root, getRequiredOption(options, 'evidence')),
    next: getRequiredOption(options, 'next'),
  };

  if (status === 'Runtime verified') {
    fields.targetContainer = getRequiredOption(options, 'container', '目标容器');
    fields.operationPath = getRequiredOption(options, 'operation-path', '操作路径');
  }
  if (status === 'User accepted') {
    fields.acceptedBy = getRequiredOption(options, 'accepted-by', '验收人');
    fields.device = getRequiredOption(options, 'device', '设备');
    fields.conclusion = getRequiredOption(options, 'conclusion', '结论');
  }

  const record = createEvidenceRecord(fields);
  appendEvidenceRecord(root, record);
  emit(record, options.json === true);
} catch (error) {
  console.error(`governance:record 失败：${error.message}`);
  process.exitCode = 1;
}
