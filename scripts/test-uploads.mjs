import fs from 'fs';
import path from 'path';

const url = 'http://localhost:3000/api/upload';

async function testUpload(folder, expectedBucket, filename, mimeType) {
  console.log(`\nTesting upload for folder: "${folder}" (Expected Bucket: "${expectedBucket}")...`);
  
  // Create a dummy file buffer
  const fileContent = `Dummy content for testing ${folder}`;
  const blob = new Blob([fileContent], { type: mimeType });
  
  const formData = new FormData();
  formData.append('file', blob, filename);
  formData.append('folder', folder);

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    console.log(`Success! Public URL returned: ${result.url}`);

    if (result.url.includes(`/storage/v1/object/public/${expectedBucket}/`)) {
      console.log(`✓ Verification PASSED: URL correctly contains the bucket "${expectedBucket}".`);
      return true;
    } else {
      console.error(`✗ Verification FAILED: URL does not contain expected bucket "${expectedBucket}".`);
      return false;
    }
  } catch (err) {
    console.error(`✗ Upload failed: ${err.message}`);
    return false;
  }
}

async function run() {
  console.log('Starting upload API verification tests...');
  
  const tests = [
    { folder: 'news', expectedBucket: 'news-media', filename: 'test-news.png', mimeType: 'image/png' },
    { folder: 'board', expectedBucket: 'news-media', filename: 'test-board.jpg', mimeType: 'image/jpeg' },
    { folder: 'library', expectedBucket: 'library-files', filename: 'test-library.pdf', mimeType: 'application/pdf' },
    { folder: 'documents', expectedBucket: 'transparency-docs', filename: 'test-doc.pdf', mimeType: 'application/pdf' }
  ];

  let allPassed = true;
  for (const test of tests) {
    const passed = await testUpload(test.folder, test.expectedBucket, test.filename, test.mimeType);
    if (!passed) allPassed = false;
  }

  if (allPassed) {
    console.log('\n======================================');
    console.log('✓ ALL UPLOAD API TESTS PASSED SUCCESSFULLY!');
    console.log('======================================');
    process.exit(0);
  } else {
    console.error('\n======================================');
    console.error('✗ SOME UPLOAD API TESTS FAILED!');
    console.error('======================================');
    process.exit(1);
  }
}

run();
