const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, '../src');

function getFilesRecursively(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(filePath));
    } else if (file.endsWith('.js')) {
      results.push(filePath);
    }
  });
  return results;
}

async function verify() {
  console.log('Verifying all JavaScript files under src/ ...');
  const files = getFilesRecursively(srcDir);
  console.log(`Found ${files.length} JavaScript files.`);

  let successCount = 0;
  let failCount = 0;

  for (const file of files) {
    // Skip some files if necessary (e.g. index.js that boots server if required directly, but usually it's fine)
    const relativePath = path.relative(srcDir, file);
    if (relativePath === 'server.js' || relativePath === 'app.js') {
      continue;
    }
    try {
      require(file);
      successCount++;
    } catch (error) {
      console.error(`ERROR in file: src/${relativePath}`);
      console.error(error);
      failCount++;
    }
  }

  console.log('\nVerification Summary:');
  console.log(`- Success: ${successCount} files imported successfully.`);
  console.log(`- Failed: ${failCount} files failed to import.`);
  if (failCount > 0) {
    process.exit(1);
  } else {
    console.log('All files imported successfully! No syntax or import errors.');
  }
}

verify();
