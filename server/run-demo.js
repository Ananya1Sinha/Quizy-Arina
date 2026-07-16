const { MongoMemoryServer } = require('mongodb-memory-server');
const { execSync } = require('child_process');

async function run() {
  console.log('Starting In-Memory MongoDB Server...');
  // Create an in-memory MongoDB instance
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  console.log(`In-Memory MongoDB started at: ${uri}`);
  process.env.MONGODB_URI = uri;

  // Run the seed script using the in-memory database URI
  console.log('Seeding the database...');
  try {
    execSync('node scripts/seed.js', {
      env: { ...process.env, MONGODB_URI: uri },
      stdio: 'inherit'
    });
    console.log('Database seeded successfully.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }

  // Load and start the main server
  console.log('Starting application server...');
  require('./server.js');
}

run().catch(console.error);
