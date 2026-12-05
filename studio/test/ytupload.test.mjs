// YouTube upload (lib/ytupload.mjs) and study fetch (lib/ytfetch.mjs): no network, fakes only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { videoResource, pkce, authUrl, captionBody, plan, SCOPES, CHUNK } from '../lib/ytupload.mjs';
import { checkUrl, usageRule, refuse, fetchReference } from '../lib/ytfetch.mjs';

test('video resource: private by default, YouTube limits checked before any upload', () => {
  const r = videoResource({ title: 'عنوان', description: 'وصف' });
  assert.equal(r.status.privacyStatus, 'private'); assert.equal(r.status.selfDeclaredMadeForKids, false); assert.equal(r.snippet.defaultLanguage, 'ar');
  assert.throws(() => videoResource({ title: '' }), /title is required/);
  assert.throws(() => videoResource({ title: 'x'.repeat(101) }), /100/);
  assert.throws(() => videoResource({ title: 'ok', description: '<one or two lines>' }), /placeholder/);
  assert.throws(() => videoResource({ title: 'ok', privacy: 'public', publishAt: '2999-01-01T00:00:00Z' }), /private/);
  assert.equal(videoResource({ title: 'ok', publishAt: '2999-01-01T00:00:00Z' }).status.publishAt, '2999-01-01T00:00:00.000Z');
  assert.equal(CHUNK % (256 * 1024), 0);
});

test('sign-in uses PKCE S256, offline access and only the two YouTube scopes', () => {
  const { verifier, challenge } = pkce();
  assert.equal(challenge, createHash('sha256').update(verifier).digest('base64url'));
  const u = new URL(authUrl({ clientId: 'c', redirect: 'http://127.0.0.1:9', challenge, state: 's' }));
  assert.equal(u.searchParams.get('code_challenge_method'), 'S256'); assert.equal(u.searchParams.get('access_type'), 'offline');
  assert.deepEqual(u.searchParams.get('scope').split(' '), SCOPES);
});

test('plan reads the pack, refuses an unfilled description; captions body is multipart/related', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ytu-')), v = join(dir, 'film.mp4'), pack = join(dir, 'film.youtube');
  writeFileSync(v, 'x'); mkdirSync(pack); writeFileSync(join(pack, 'description.txt'), 'Title\n\n<one or two lines>'); writeFileSync(join(pack, 'captions.srt'), '1\n00:00:00,000 --> 00:00:01,000\nمرحبا\n');
  assert.throws(() => plan(v, { title: 'T' }), /placeholder/);
  writeFileSync(join(pack, 'description.txt'), 'وصف حقيقي\n0:00 بداية');
  const p = plan(v, { title: 'T', tags: 'a, b', 'dry-run': true });
  assert.deepEqual(p.resource.snippet.tags, ['a', 'b']); assert.ok(p.captions.endsWith('captions.srt'));
  const c = captionBody('vid', 'ar', 'film', p.captions);
  assert.match(c.type, /^multipart\/related; boundary=/); assert.match(c.body.toString(), /"videoId":"vid"/); assert.match(c.body.toString(), /مرحبا/);
});

test('fetch: links checked, live/private/long refused, licence decides the rule', () => {
  assert.throws(() => checkUrl('file:///etc/passwd'), /http/);
  assert.match(refuse({ live_status: 'is_live' }), /live/);
  assert.match(refuse({ availability: 'subscriber_only' }), /public/);
  assert.match(refuse({ duration: 900 }), /300/);
  assert.equal(refuse({ duration: 60, availability: 'public' }), null);
  assert.match(usageRule({ license: 'Creative Commons Attribution license (reuse allowed)' }).rule, /attribution/i);
  assert.match(usageRule({}).rule, /Study only/);
});

test('fetch with a fake yt-dlp writes source.json; a proxy block says so plainly', () => {
  const out = mkdtempSync(join(tmpdir(), 'ytf-'));
  const run = (cmd, args) => {
    if (args.includes('--dump-json')) return { status: 0, stdout: JSON.stringify({ id: 'abc', title: 'T', channel: 'C', duration: 30, availability: 'public', license: '' }) };
    writeFileSync(join(out, 'abc.mp4'), 'x'); return { status: 0 };
  };
  const r = fetchReference('https://example.com/v', { out, run, env: { STUDIO_YTDLP: 'yt-dlp' } });
  assert.equal(JSON.parse(readFileSync(join(out, 'source.json'), 'utf8')).rule, r.info.rule);
  assert.throws(() => fetchReference('https://example.com/v', { out, env: { STUDIO_YTDLP: 'yt-dlp' }, run: () => ({ status: 1, stderr: 'Tunnel connection failed: 403' }) }), /network blocks/);
});
