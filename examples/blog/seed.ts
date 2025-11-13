
// This file is a conceptual example of how you would seed your database
// using the generated domain services. It cannot be run directly in this
// environment, as it requires a live database connection and the generated files.

/*
import { Pool } from 'pg';
import { userDomain, postDomain, commentDomain, DomainContext } from '../../generated/domain';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adminUser = {
  id: 'a0000000-0000-0000-0000-000000000001',
  tenantId: 't0000000-0000-0000-0000-000000000001',
  role: 'admin',
};

const regularUser = {
  id: 'a0000000-0000-0000-0000-000000000002',
  tenantId: 't0000000-0000-0000-0000-000000000001',
  role: 'user',
};

const adminContext: DomainContext = {
  user: adminUser,
  db: pool,
  audit: { record: () => {} },
};

const userContext: DomainContext = {
    user: regularUser,
    db: pool,
    audit: { record: () => {} },
};

async function seed() {
  console.log('Seeding database...');

  // Create users
  await userDomain.create(adminContext, {
      id: adminUser.id,
      tenantId: adminUser.tenantId,
      email: 'admin@forge.com',
      role: 'admin'
  });
  console.log('Created admin user.');
  
  await userDomain.create(adminContext, {
      id: regularUser.id,
      tenantId: regularUser.tenantId,
      email: 'user@forge.com',
      role: 'user'
  });
  console.log('Created regular user.');

  // Create posts
  const post1 = await postDomain.create(adminContext, {
    title: 'Forge: A New Era',
    content: 'Welcome to the future of backend development.',
    authorId: adminUser.id,
    published: true,
  });
  console.log('Created post 1.');
  
  const post2 = await postDomain.create(userContext, {
    title: 'My First Post',
    content: 'This is a post by a regular user.',
    authorId: regularUser.id,
    published: false, // Unpublished
  });
  console.log('Created post 2 (unpublished).');

  // Create comments
  await commentDomain.create(userContext, {
    content: 'This is an amazing framework!',
    postId: post1.id,
    authorId: regularUser.id,
  });
  console.log('Created comment.');

  console.log('Seeding complete!');
  await pool.end();
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
*/
console.log("This is a conceptual seed script. To run it, uncomment the code, install 'pg', set DATABASE_URL, and ensure generated files exist.");
