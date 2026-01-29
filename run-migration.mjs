import { spawn } from 'child_process';

const child = spawn('npx', ['drizzle-kit', 'generate'], {
  cwd: '/home/ubuntu/almahfal-events',
  stdio: ['pipe', 'pipe', 'pipe']
});

child.stdout.on('data', (data) => {
  const output = data.toString();
  console.log(output);
  
  // Auto-select "create column" option
  if (output.includes('create column') || output.includes('created or renamed')) {
    setTimeout(() => {
      child.stdin.write('\n');
    }, 100);
  }
});

child.stderr.on('data', (data) => {
  console.error(data.toString());
});

child.on('close', (code) => {
  console.log(`Process exited with code ${code}`);
  
  // Run migrate after generate
  if (code === 0) {
    const migrate = spawn('npx', ['drizzle-kit', 'migrate'], {
      cwd: '/home/ubuntu/almahfal-events',
      stdio: 'inherit'
    });
    
    migrate.on('close', (migrateCode) => {
      console.log(`Migration exited with code ${migrateCode}`);
    });
  }
});
