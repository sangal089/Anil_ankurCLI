const os = require('os');
const fs = require('fs');
const path = require('path');

const LOG_FILE = 'bugasura-reporter.log';

function _log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  fs.appendFileSync(LOG_FILE, line, 'utf-8');
}

function parseExpectedActual(errorMessage) {
  if (!errorMessage) return {};
  const lines = errorMessage.split('\n').map(l => l.replace(/\u001b\[\d+m/g, '').trim()).filter(Boolean);
  let expected, actual;

  // Pattern: toBe / toEqual — "Expected: X\nReceived: Y"
  const eqMatch = errorMessage.replace(/\u001b\[\d+m/g, '').match(/Expected:\s*(.+)\nReceived:\s*(.+)/);
  if (eqMatch) {
    expected = eqMatch[1].replace(/^["']|["']$/g, '');
    actual = eqMatch[2].replace(/^["']|["']$/g, '');
    return { expected, actual };
  }

  // Pattern: toHaveURL — "Expected pattern: X\nReceived string: Y"
  const urlMatch = errorMessage.replace(/\u001b\[\d+m/g, '').match(/Expected pattern:\s*(.+)\nReceived string:\s*(.+)/);
  if (urlMatch) {
    expected = urlMatch[1].replace(/^["']|["']$/g, '');
    actual = urlMatch[2].replace(/^["']|["']$/g, '');
    return { expected, actual };
  }

  // Pattern: toContain / toBeTruthy etc. — use first and last meaningful lines
  if (lines.length >= 2) {
    expected = lines[lines.length - 2];
    actual = lines[lines.length - 1];
  }

  return { expected, actual };
}

function buildDescription(test, result, envConfig) {
  const error = result.errors?.[0];
  const rawMsg = error?.message || '';
  const cleanMsg = rawMsg.replace(/\u001b\[\d+m/g, '');
  const { expected, actual } = parseExpectedActual(rawMsg);
  const titlePath = test.titlePath ? test.titlePath() : [];
  const projectName = titlePath[0] || test.parent?.project()?.project?.name || 'unknown';
  const testFile = test.location.file || 'unknown';
  const testLine = test.location.line || 'unknown';

  const sections = [
    '## Test Failure Details',
    '',
    `**Test:** ${test.title}`,
    `**File:** \`${testFile}\``,
    `**Line:** ${testLine}`,
    `**Project:** ${projectName}`,
    '',
  ];

  if (expected || actual) {
    sections.push('### Expected vs Actual', '');
    if (expected) sections.push(`- **Expected Result:** \`${expected}\``);
    if (actual) sections.push(`- **Actual Result:** \`${actual}\``);
    sections.push('');
  }

  sections.push('### Error Message', '', '```', cleanMsg || '(no error message)', '```', '');

  if (error?.stack) {
    sections.push('### Stack Trace', '', '```', error.stack.replace(/\u001b\[\d+m/g, ''), '```', '');
  }

  sections.push('---', '', '### Execution Context', '', `**URL:** ${envConfig.url || 'N/A'}`);
  sections.push(`**Environment:** ${envConfig.environment || (process.env.CI ? 'CI' : 'Local')}`);
  sections.push(`**Browser:** ${projectName}`);
  sections.push(`**OS:** ${os.type()} ${os.release()}`);
  sections.push(`**Node:** ${process.version}`);
  if (envConfig.credentials) {
    sections.push('', '**Test Credentials:**');
    for (const [k, v] of Object.entries(envConfig.credentials)) {
      sections.push(`- ${k}: \`${v}\``);
    }
  }
  sections.push('', `**Reported by:** ${os.userInfo().username || process.env.BUGASURA_USER_NAME || 'unknown'}`);

  return sections.join('\n');
}

class BugasuraReporter {
  constructor(options) {
    this.options = options;
    this.filedTests = new Set();
    this.pendingBugs = [];
    this._existingSummaries = null;
    _log('Reporter initialized');
  }

  onTestEnd(test, result) {
    _log(`onTestEnd: "${test.title}" status=${result.status} retry=${result.retry}`);
    if (result.status !== 'failed') return;
    if (test.retries > 0 && result.retry < test.retries) return;

    const testId = test.titlePath().join('::');
    if (this.filedTests.has(testId)) return;
    this.filedTests.add(testId);

    this.pendingBugs.push({ test, result });
    _log('Queued bug for filing');
  }

  async onExit() {
    _log(`onExit: filing ${this.pendingBugs.length} bug(s)`);

    const apiKey = process.env.BUGASURA_API_KEY;
    const teamId = process.env.BUGASURA_TEAM_ID || process.env.BUGASURA_PROJECT_ID;
    const projectId = process.env.BUGASURA_PROJECT_ID || teamId;
    const sprintId = process.env.BUGASURA_SPRINT_ID;

    if (!apiKey || !teamId || !sprintId) {
      console.warn('[Bugasura] SKIPPED — BUGASURA_API_KEY, BUGASURA_TEAM_ID, and BUGASURA_SPRINT_ID must be set');
      return;
    }

    const assigneeId = process.env.BUGASURA_ASSIGNEE_ID;
    const systemUser = os.userInfo().username || process.env.BUGASURA_USER_NAME || 'unknown';
    const envConfig = {
      url: process.env.TEST_URL || 'https://homehealth.medocity.com',
      environment: process.env.CI ? 'CI' : 'Local',
      credentials: process.env.TEST_USERNAME ? {
        username: process.env.TEST_USERNAME,
        password: process.env.TEST_PASSWORD || '***',
      } : null,
    };

    // Pre-fetch existing issues for duplicate detection
    _log('Fetching existing issues for duplicate check...');
    try {
      const listUrl = `https://api.bugasura.io/issues/list?team_id=${teamId}&project_id=${projectId || ''}&start_at=0&max_results=100`;
      const listRes = await fetch(listUrl, {
        headers: {
          'Authorization': `Basic ${apiKey}`,
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      });
      if (listRes.ok) {
        const listData = await listRes.json();
        this._existingSummaries = new Set(
          (listData.issue_list || []).map(i => i.summary)
        );
        _log(`Fetched ${this._existingSummaries.size} existing issues`);
      }
    } catch (err) {
      _log(`Failed to fetch issue list: ${err.message}`);
    }

    for (const { test, result } of this.pendingBugs) {
      await this._fileBug(test, result, apiKey, teamId, sprintId, projectId, assigneeId, systemUser, envConfig);
    }
  }

  async _fileBug(test, result, apiKey, teamId, sprintId, projectId, assigneeId, systemUser, envConfig) {
    const summary = test.title;

    // Duplicate check
    if (this._existingSummaries && this._existingSummaries.has(summary)) {
      console.log(`[Bugasura] Duplicate bug found in Bugasura, skipping report creation: "${summary}"`);
      return;
    }

    const description = buildDescription(test, result, envConfig);
    _log(`Summary: "${summary}"`);

    // Gather attachments from result
    const attachments = (result.attachments || []).filter(a => a.path && fs.existsSync(a.path));
    const hasAttachments = attachments.length > 0;

    if (hasAttachments) {
      _log(`Found ${attachments.length} attachment(s) to upload`);
      await this._fileBugWithAttachments(summary, description, attachments, apiKey, teamId, sprintId, assigneeId);
    } else {
      await this._fileBugSimple(summary, description, apiKey, teamId, sprintId, assigneeId);
    }

    // Track summary for future duplicate checks within same run
    if (this._existingSummaries) {
      this._existingSummaries.add(summary);
    }
  }

  async _fileBugSimple(summary, description, apiKey, teamId, sprintId, assigneeId) {
    const params = new URLSearchParams();
    params.append('team_id', teamId);
    params.append('sprint_id', sprintId);
    params.append('summary', summary);
    params.append('description', description);
    params.append('issue_type', 'Issue');
    params.append('severity', 'MEDIUM');
    if (assigneeId) params.append('issue_assignees', assigneeId);

    try {
      _log('Sending POST (url-encoded)');
      const response = await fetch('https://api.bugasura.io/issues/add', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${apiKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
        },
        body: params,
        signal: AbortSignal.timeout(15000),
      });
      const body = await response.text().catch(() => '');
      _log(`Response: ${response.status} ${body.substring(0, 300)}`);
      if (!response.ok) {
        console.error(`[Bugasura] FAILED (${response.status}): ${body}`);
      } else {
        console.log(`[Bugasura] Bug filed: "${summary}"`);
      }
    } catch (err) {
      _log(`NETWORK ERROR: ${err.message}`);
      console.error(`[Bugasura] NETWORK ERROR: ${err.message}`);
    }
  }

  async _fileBugWithAttachments(summary, description, attachments, apiKey, teamId, sprintId, assigneeId) {
    const boundary = '----BugasuraBoundary' + Date.now().toString(36);

    try {
      const fields = {
        team_id: teamId,
        sprint_id: sprintId,
        summary,
        description,
        issue_type: 'Issue',
        severity: 'MEDIUM',
      };
      if (assigneeId) fields['issue_assignees'] = assigneeId;

      // Multipart body parts as buffer chunks
      const chunks = [];

      for (const [key, val] of Object.entries(fields)) {
        chunks.push(Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${val}\r\n`,
          'utf-8'
        ));
      }

      for (const att of attachments) {
        const fileName = path.basename(att.path);
        const fileContent = fs.readFileSync(att.path);
        const contentType = att.contentType || 'application/octet-stream';
        chunks.push(Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="issue_files[]"; filename="${fileName}"\r\nContent-Type: ${contentType}\r\n\r\n`,
          'utf-8'
        ));
        chunks.push(fileContent);
        chunks.push(Buffer.from('\r\n', 'utf-8'));
      }

      chunks.push(Buffer.from(`--${boundary}--\r\n`, 'utf-8'));

      const body = Buffer.concat(chunks);

      _log(`Sending POST (multipart, ${attachments.length} file(s))`);

      const response = await fetch('https://api.bugasura.io/issues/add', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${apiKey}`,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
        },
        body,
        signal: AbortSignal.timeout(30000),
      });

      const resBody = await response.text().catch(() => '');
      _log(`Response: ${response.status} ${resBody.substring(0, 300)}`);

      if (!response.ok) {
        console.error(`[Bugasura] FAILED (${response.status}): ${resBody}`);
      } else {
        console.log(`[Bugasura] Bug filed with attachments: "${summary}"`);
      }
    } catch (err) {
      _log(`UPLOAD ERROR: ${err.message}`);
      console.error(`[Bugasura] UPLOAD ERROR: ${err.message}`);
    }
  }
}

module.exports = BugasuraReporter;
