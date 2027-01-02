import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const css = read('./academy-learning-resources-v81.css');
const migration = read('./supabase/migrations/20270102111500_academy_cloudinary_media_assets_v88.sql');
const pkg = JSON.parse(read('./package.json'));

assert.match(api, /admin-academy-media-upload/);
assert.match(api, /if \(\['POST', 'PUT', 'PATCH'\]\.includes\(request\.method\) && !\['challenge-media-upload','admin-academy-media-upload'\]\.includes\(action\)\)/,
  'Multipart Academy uploads must bypass the JSON body parser.');
assert.match(api, /if \(action\.startsWith\('admin-academy'\)\)\s*\{\s*if \(!\(await isAdmin\(context, request\)\)\)/,
  'The Cloudinary upload route must stay behind the administrator session gate.');
assert.match(api, /CLOUDINARY_CLOUD_NAME/);
assert.match(api, /CLOUDINARY_API_KEY/);
assert.match(api, /CLOUDINARY_API_SECRET/);
assert.match(api, /type: 'authenticated'/);
assert.match(api, /cloudinaryUploadSignature/);
assert.match(api, /cloudinaryDeleteUploadedAsset/);
assert.match(api, /gb_academy_media_assets/);
assert.match(api, /cloudinary_asset_id/);
assert.match(api, /cloudinary_public_id/);
assert.match(api, /cloudinary_resource_type/);
assert.match(api, /cloudinary_delivery_type/);
assert.match(api, /status: 'pending'/);
assert.match(api, /status: 'attached'/);
assert.match(api, /status: 'orphaned'/);
assert.match(api, /cloudinaryAuthenticatedDeliveryUrl/);
assert.match(api, /upload_request_id: uploadRequestId/);
assert.match(api, /select=id,module_id,original_filename,mime_type,file_size_bytes,status&upload_request_id=eq/);
assert.match(api, /String\(asset\.upload_request_id\) === retryRequestId/);
assert.match(api, /return json\(\{ lesson: priorLesson, reused: true \}\)/);

assert.match(api, /expiresAt = timestamp \+ 1800/);
assert.match(api, /type: 'authenticated'/);
assert.match(api, /resource_type/);
assert.match(api, /\/download\?/);

assert.match(api, /student-academy-media-download/);
assert.match(api, /studentCanAccessAcademyLesson\(context, student\.id, asset\.lesson_id\)/,
  'A learner must be re-authorised against the lesson, topic, course, programme and subject entitlements when downloading protected media.');
assert.match(api, /return new Response\(cloudResponse\.body/);
assert.match(api, /'cache-control': 'private, no-store, max-age=0'/);
assert.match(api, /String\(lessonRef\[0\]\.module_id\) !== String\(asset\.module_id\)/);
assert.match(api, /resource_url:mediaAssetByLesson\.has\(String\(lesson\.id\)\)/,
  'The Academy response must expose an app-local protected download endpoint, not a Cloudinary signed URL.');
assert.doesNotMatch(api, /resource_url:mediaAssetByLesson\.has\(String\(lesson\.id\)\)\?\(signedUrl/);

assert.match(app, /const apiUpload=async/);
assert.match(app, /id="gbAcFile"/);
assert.match(app, /apiUpload\('admin-academy-media-upload'/);
assert.match(app, /body\.mediaAssetId=mediaAsset\.id/);
assert.match(app, /External document link \(optional\)/);
assert.match(app, /academyMediaAsset/);
assert.match(app, /student-academy-media-download&assetId=/);
assert.match(app, /'x-student-session':studentAuth\.token/);
assert.match(app, /URL\.createObjectURL\(blob\)/);
assert.match(app, /studentTrackAcademyLessonAccess\(lessonId,eventType\)/);

assert.match(app, /const fileInput=\$\('#gbAcFile'\);if\(fileInput\)fileInput\.value=''/,
  'A successful upload must clear the browser file field so a retry does not upload a duplicate.');
assert.match(css, /\.gb-academy-modal input\[type="file"\]/);
assert.match(css, /\.gb-academy-uploaded-file/);

assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.gb_academy_media_assets/);
assert.match(migration, /upload_request_id uuid UNIQUE/);
assert.match(migration, /cloudinary_asset_id text NOT NULL UNIQUE/);
assert.match(migration, /cloudinary_public_id text NOT NULL UNIQUE/);
assert.match(migration, /cloudinary_delivery_type text NOT NULL DEFAULT 'authenticated'/);
assert.match(migration, /CHECK \(status IN \('pending', 'attached', 'orphaned', 'deleted'\)\)/);
assert.match(migration, /ENABLE ROW LEVEL SECURITY/);
assert.match(migration, /REVOKE ALL ON TABLE public\.gb_academy_media_assets FROM anon, authenticated/);
assert.doesNotMatch(migration, /DROP TABLE|TRUNCATE|DELETE FROM/i);
assert.equal(typeof pkg.scripts['test:cloudinary-media'], 'string');
assert.match(pkg.scripts.check, /qa_master_cloudinary_media_v88\.mjs/);

console.log('PASS: Academy media uploads are administrator-gated, server-signed, authenticated in Cloudinary, recorded in Supabase metadata and delivered to students through signed access-filtered URLs.');
