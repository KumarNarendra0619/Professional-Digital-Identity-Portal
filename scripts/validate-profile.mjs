import fs from 'node:fs';
import assert from 'node:assert/strict';

const profilePath = new URL('../data/profile.json', import.meta.url);
const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

assert.ok(profile && typeof profile === 'object' && !Array.isArray(profile), 'Profile must be a JSON object');
for (const field of ['name', 'role', 'institution', 'summary', 'about']) {
  assert.equal(typeof profile[field], 'string', `Required string field missing: ${field}`);
  assert.ok(profile[field].trim(), `Required string field is empty: ${field}`);
}
for (const field of ['researchAreas', 'publications', 'projects', 'links', 'awards', 'professionalRoles', 'qualifications']) {
  assert.ok(Array.isArray(profile[field]), `Expected array field: ${field}`);
}
assert.ok(profile.publications.length > 0, 'At least one publication/accepted-output record is required');
assert.ok(profile.links.every(item => item && typeof item.label === 'string' && typeof item.url === 'string'), 'Every link needs a label and URL');
for (const item of profile.links) {
  const url = new URL(item.url);
  assert.ok(['https:', 'mailto:'].includes(url.protocol), `Unsupported link protocol: ${item.url}`);
}
if (profile.cvUrl) {
  const cv = new URL(profile.cvUrl);
  assert.equal(cv.protocol, 'https:', 'CV URL must use HTTPS');
}
assert.ok(!/service_role|sb_secret_|-----BEGIN PRIVATE KEY-----/i.test(JSON.stringify(profile)), 'Privileged credential pattern found in public profile data');

console.log('Profile validation passed.');
console.log(`Profile: ${profile.name}`);
console.log(`Research areas: ${profile.researchAreas.length}; publications: ${profile.publications.length}; projects: ${profile.projects.length}`);
