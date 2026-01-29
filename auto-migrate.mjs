import { spawn } from 'child_process';
import readline from 'readline';

const child = spawn('npx', ['drizzle-kit', 'generate'], {
  cwd: '/home/ubuntu/almahfal-events',
  stdio: ['pipe', 'pipe', 'pipe']
});

let outputBuffer = '';

child.stdout.on('data', (data) => {
  const output = data.toString();
  outputBuffer += output;
  process.stdout.write(output);
  
  // Check for prompts and auto-respond
  if (output.includes('❯') && (output.includes('create column') || output.includes('created or renamed'))) {
    // Send Enter to select default option (create column)
    child.stdin.write('\n');
  }
});

child.stderr.on('data', (data) => {
  process.stderr.write(data.toString());
});

child.on('close', (code) => {
  console.log(`\nGenerate process exited with code ${code}`);
  
  if (code === 0) {
    console.log('\nRunning migrate...');
    const migrate = spawn('npx', ['drizzle-kit', 'migrate'], {
      cwd: '/home/ubuntu/almahfal-events',
      stdio: 'inherit'
    });
    
    migrate.on('close', (migrateCode) => {
      console.log(`Migration exited with code ${migrateCode}`);
      process.exit(migrateCode);
    });
  } else {
    process.exit(code);
  }
});

// Handle timeout
setTimeout(() => {
  console.log('\nTimeout reached, killing process...');
  child.kill();
  process.exit(1);
}, 300000); // 5 minutes timeout
