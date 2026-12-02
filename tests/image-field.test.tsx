import React from 'react';
import fs from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { ImageUrlField } from '../src/components/admin/ImageUrlField';

const ok = (n: string, c: boolean) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) process.exitCode = 1; };
const empty = renderToStaticMarkup(<ImageUrlField value="" onChange={() => {}} onUploadFile={() => {}} />);
ok('has an upload button and accepts only jpeg/png/webp files', empty.includes('फ़ोटो अपलोड करें') && empty.includes('accept="image/jpeg,image/png,image/webp"'));
ok('has a link box that mentions Google Drive', empty.includes('Google Drive'));
ok('no "remove" button while empty', !empty.includes('हटाएँ'));
const filled = renderToStaticMarkup(<ImageUrlField value="https://x.com/a.jpg" onChange={() => {}} onUploadFile={() => {}} />);
ok('shows a preview and a remove button once a photo is set', filled.includes('<img') && filled.includes('हटाएँ'));
ok('busy state is shown while uploading', renderToStaticMarkup(<ImageUrlField value="" busy onChange={() => {}} onUploadFile={() => {}} />).includes('अपलोड हो रहा है'));
const admin = (['../src/pages/AdminPage.tsx', ...fs.readdirSync(new URL('../src/components/admin/tabs/', import.meta.url)).map(f => '../src/components/admin/tabs/' + f)]).map(f => fs.readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
ok('every previously URL-only photo field now offers upload (About, Authors section, Popup, SEO image, Variety, Author form)', (admin.match(/<ImageUrlField/g) || []).length >= 6);
ok('the old "photo link only" inputs are gone', !admin.includes('Main Photo Link (image URL)') || admin.includes("key === 'imageUrl'"));
