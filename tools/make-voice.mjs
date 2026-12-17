// Records every ÓNIX line once with your ElevenLabs voice, so the demo speaks with no key in the browser.
// Node 18+ with a private environment variable:   ELEVEN_API_KEY=... ELEVEN_VOICE_ID=... node tools/make-voice.mjs
// The key is read from the environment and is never written to any file.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const key = process.env.ELEVEN_API_KEY, voice = process.env.ELEVEN_VOICE_ID || 'T2sZgOl8ol4kf4u6yM2z', model = process.env.ELEVEN_MODEL || 'eleven_multilingual_v2';
if (!key) { console.error('Set ELEVEN_API_KEY. The ONIX voice ID is preselected; ELEVEN_VOICE_ID can override it.'); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const all = JSON.parse(fs.readFileSync(path.join(root, 'tools/lines.json'), 'utf8'));
const lines = [...new Set(Object.values(all).flat())]; const map = {}; fs.mkdirSync(path.join(root, 'audio'), { recursive: true });
for (const [i, t] of lines.entries()) {
  const f = crypto.createHash('sha1').update(voice + model + t).digest('hex').slice(0, 16) + '.mp3', p = path.join(root, 'audio', f); map[t] = f;
  if (fs.existsSync(p)) continue;
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: t, model_id: model }) });
  if (!r.ok) { const detail = (await r.json().catch(() => ({}))).detail;
    const reason = ['missing_permissions','invalid_api_key','quota_exceeded','voice_not_found','voice_not_available','paid_plan_required','detected_unusual_activity','rate_limit_exceeded','invalid_voice_id','voice_access_denied','insufficient_credits','subscription_required'].find(code => code === detail?.status || code === detail?.code);
    console.error('Failed on line', i + 1, r.status, reason || 'provider_error'); process.exit(1); }
  const bytes = Buffer.from(await r.arrayBuffer());
  if (!r.headers.get('content-type')?.startsWith('audio/') || bytes.length < 512 ||
      !(bytes.toString('ascii',0,3) === 'ID3' || (bytes[0] === 255 && (bytes[1] & 224) === 224))) throw Error('Invalid MP3 on line ' + (i+1));
  fs.writeFileSync(p, bytes); console.log(`${i + 1}/${lines.length}`, t);
}
fs.writeFileSync(path.join(root, 'audio/manifest.js'), '/* Recorded ÓNIX lines (generated). */\nwindow.ONIX_AUDIO = ' + JSON.stringify(map, null, 1) + ';\n');
console.log('Done:', lines.length, 'lines. Commit the audio folder.');
