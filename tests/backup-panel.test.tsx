import React from 'react';
import fs from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { BackupPanel } from '../src/components/admin/BackupPanel';

const ok = (n: string, c: boolean) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) process.exitCode = 1; };
const html = renderToStaticMarkup(<BackupPanel sessionToken="t" />);
ok('Backup Now button and setup hint are shown', html.includes('Backup Now') && html.includes('GOOGLE_APPS_SCRIPT_WEBHOOK_URL'));
ok('no progress bar / no error before anything is run', !html.includes('role="alert"') && !html.includes('tabs</p>'));
const admin = (['../src/pages/AdminPage.tsx', ...fs.readdirSync(new URL('../src/components/admin/tabs/', import.meta.url)).map(f => '../src/components/admin/tabs/' + f)]).map(f => fs.readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
ok('Dashboard uses the step-by-step panel (old one-shot handler is gone)', admin.includes('<BackupPanel sessionToken={sessionToken} />') && !admin.includes('/api/admin/backup-now'));
const panel = fs.readFileSync(new URL('../src/components/admin/BackupPanel.tsx', import.meta.url), 'utf8');
ok('panel runs steps in a loop (pointer) and then finalizes', panel.includes('call(sessionToken, ptr)') && panel.includes('ptr = step.next') && panel.includes('finalize: true'));
ok('panel mentions that ALL tables are backed up and secrets are hidden', html.includes('SAARI tables') && html.includes('[hidden]'));
ok('timeouts (502/504) and expired login get a plain explanation', panel.includes('504') && panel.includes('401'));
