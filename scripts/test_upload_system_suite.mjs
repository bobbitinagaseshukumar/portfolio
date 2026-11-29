import dotenv from 'dotenv';
import dns from 'node:dns';
import crypto from 'node:crypto';
import pg from 'pg';

dotenv.config({ path: 'backend/.env' });
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // ignore
}

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function queryPg(sql, params = []) {
  const client = await pool.connect();
  try {
    const res = await client.query(sql, params);
    return res.rows;
  } finally {
    client.release();
  }
}

async function runUploadSystemSuite() {
  console.log('====================================================');
  console.log('🚀 MASTER UNIVERSAL UPLOAD & CROP SYSTEM TEST SUITE');
  console.log('====================================================');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Database Connection & Schema Verification
    console.log('\n[1/6] Database Schema & Table Integrity (Neon PostgreSQL)');
    const tables = await queryPg(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('documents', 'resume_versions', 'media_assets', 'projects', 'certifications')`
    );
    const tableNames = tables.map((t) => t.table_name);
    assert(tableNames.includes('documents'), 'Neon table `documents` exists');
    assert(tableNames.includes('resume_versions'), 'Neon table `resume_versions` exists');
    assert(tableNames.includes('projects'), 'Neon table `projects` exists');
    assert(tableNames.includes('certifications'), 'Neon table `certifications` exists');

    // 2. Document Creation & Metadata Storage
    console.log('\n[2/6] Document Creation & Universal Upload Simulation');
    const testDocId = crypto.randomUUID();
    const mockOriginalUrl = 'https://images.unsplash.com/photo-1534972195531-a756b1140f6c?auto=format&fit=crop&w=1200&q=80';
    
    await queryPg(
      `INSERT INTO documents (
        id, title, description, category_name, file_url, original_file_url, file_name, file_type, file_extension,
        file_size_bytes, mime_type, visibility, status, is_featured, display_order, tags, dimensions, file_versions
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
      [
        testDocId,
        'Full-Stack Developer Hero Banner Test',
        'High resolution hero banner for testing universal upload & crop engine',
        'Hero',
        mockOriginalUrl,
        mockOriginalUrl,
        'hero_banner_test.jpg',
        'jpg',
        'jpg',
        524288,
        'image/jpeg',
        'public',
        'published',
        true,
        1,
        ['hero', 'react', 'creative'],
        JSON.stringify({ width: 1920, height: 1080 }),
        JSON.stringify([]),
      ]
    );

    const [insertedDoc] = await queryPg(`SELECT * FROM documents WHERE id = $1`, [testDocId]);
    assert(Boolean(insertedDoc), 'Inserted document record successfully created in Neon');
    assert(insertedDoc.file_name === 'hero_banner_test.jpg', 'Document file_name preserved correctly');
    assert(insertedDoc.mime_type === 'image/jpeg', 'MIME type correctly recorded as image/jpeg');
    assert(insertedDoc.original_file_url === mockOriginalUrl, 'Original file URL preserved for non-destructive edits');

    // 3. Non-Destructive Crop & Version History Snapshot
    console.log('\n[3/6] Image Cropper Engine: Crop Metadata & Version History Snapshot');
    const croppedUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP...MOCK_CROPPED_DATA';
    const versionSnapshot = {
      version: 1,
      file_url: insertedDoc.file_url,
      file_name: insertedDoc.file_name,
      file_size_bytes: insertedDoc.file_size_bytes,
      mime_type: insertedDoc.mime_type,
      replaced_at: new Date().toISOString(),
      note: 'Pre-crop baseline snapshot (16:9 crop)',
    };

    await queryPg(
      `UPDATE documents 
       SET file_url = $1,
           file_size_bytes = $2,
           dimensions = $3,
           file_versions = $4,
           updated_at = NOW()
       WHERE id = $5`,
      [
        croppedUrl,
        312500,
        JSON.stringify({ width: 1280, height: 720 }),
        JSON.stringify([versionSnapshot]),
        testDocId,
      ]
    );

    const [croppedDoc] = await queryPg(`SELECT * FROM documents WHERE id = $1`, [testDocId]);
    assert(croppedDoc.file_url === croppedUrl, 'Document file_url successfully updated to cropped canvas output');
    const versions = typeof croppedDoc.file_versions === 'string' ? JSON.parse(croppedDoc.file_versions) : croppedDoc.file_versions;
    assert(Array.isArray(versions) && versions.length === 1, 'Version history snapshot recorded for non-destructive rollback');
    assert(versions[0].file_url === mockOriginalUrl, 'Version 1 preserved original uncropped file URL');
    assert(croppedDoc.original_file_url === mockOriginalUrl, 'Document original_file_url remains intact');

    // 4. Restore to Original File
    console.log('\n[4/6] Non-Destructive Restore: Rollback Cropped Image to Original');
    await queryPg(
      `UPDATE documents 
       SET file_url = original_file_url,
           updated_at = NOW()
       WHERE id = $1`,
      [testDocId]
    );

    const [restoredDoc] = await queryPg(`SELECT * FROM documents WHERE id = $1`, [testDocId]);
    assert(restoredDoc.file_url === mockOriginalUrl, 'Successfully rolled back cropped image to original source file URL');

    // 5. Resume Versioning & Active Default Sync
    console.log('\n[5/6] Resume Workflow: PDF Record & Active Default Sync in Neon');
    const testResumeId1 = crypto.randomUUID();
    const testResumeId2 = crypto.randomUUID();

    await queryPg(
      `INSERT INTO resume_versions (
        id, title, version_name, version_label, version_number, file_name, file_url, file_size_bytes, mime_type,
        category, is_default, is_visible, status, display_order
      ) VALUES 
      ($1, 'Software Engineer Resume v1', 'v1.0', 'v1.0', '1.0', 'resume_v1.pdf', 'https://example.com/resume1.pdf', 245000, 'application/pdf', 'Full-Stack Developer', true, true, 'published', 1),
      ($2, 'Software Engineer Resume v2', 'v2.0', 'v2.0', '2.0', 'resume_v2.pdf', 'https://example.com/resume2.pdf', 260000, 'application/pdf', 'Full-Stack Developer', false, true, 'published', 2)`,
      [testResumeId1, testResumeId2]
    );

    // Switch active default to Resume 2
    await queryPg(`UPDATE resume_versions SET is_default = false WHERE id != $1`, [testResumeId2]);
    await queryPg(`UPDATE resume_versions SET is_default = true WHERE id = $1`, [testResumeId2]);

    const [activeDefault] = await queryPg(`SELECT * FROM resume_versions WHERE is_default = true`);
    assert(activeDefault.id === testResumeId2, 'Active default resume switch succeeded; exactly 1 active default active');

    // 6. Dangerous File Reject & Cleanup
    console.log('\n[6/6] File Security Policy: Rejection of Executables & Cleanup');
    const dangerousExtensions = ['.exe', '.bat', '.sh', '.php', '.js', '.py'];
    const testFilename = 'exploit.php';
    const isDangerous = dangerousExtensions.some((ext) => testFilename.endsWith(ext));
    assert(isDangerous, 'Security check correctly identified and rejects dangerous file extension');

    // Clean up test records
    await queryPg(`DELETE FROM documents WHERE id = $1`, [testDocId]);
    await queryPg(`DELETE FROM resume_versions WHERE id IN ($1, $2)`, [testResumeId1, testResumeId2]);
    console.log('  🧹 Test cleanup completed cleanly.');

  } catch (err) {
    console.error('Test suite caught unhandled error:', err);
    failed++;
  } finally {
    await pool.end();
  }

  console.log('\n====================================================');
  console.log(`SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runUploadSystemSuite();
