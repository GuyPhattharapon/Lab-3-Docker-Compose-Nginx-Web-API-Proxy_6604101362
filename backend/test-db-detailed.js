const { Pool } = require('pg');
require('dotenv').config();

console.log('='.repeat(60));
console.log('🔍 Database Connection Diagnostic Tool');
console.log('='.repeat(60));

// แสดง DATABASE_URL (ซ่อนรหัสผ่าน)
const dbUrl = process.env.DATABASE_URL || '';
const maskedUrl = dbUrl.replace(/:([^@]+)@/, ':****@');
console.log('\n📍 Connection String (masked):', maskedUrl);

if (!dbUrl) {
    console.error('\n❌ ERROR: DATABASE_URL is not set in .env file');
    process.exit(1);
}

// แยกส่วนประกอบของ URL
try {
    const url = new URL(dbUrl.replace('postgresql://', 'postgres://'));
    console.log('\n🔧 Connection Details:');
    console.log('   Host:', url.hostname);
    console.log('   Port:', url.port);
    console.log('   Database:', url.pathname.replace('/', ''));
    console.log('   Username:', url.username);
    console.log('   Password:', url.password ? '****' + url.password.slice(-4) : 'NOT SET');
    console.log('   Params:', url.search);
} catch (err) {
    console.error('\n⚠️  Could not parse DATABASE_URL:', err.message);
}

console.log('\n' + '='.repeat(60));
console.log('🔌 Testing Connection...');
console.log('='.repeat(60));

const pool = new Pool({
    connectionString: dbUrl,
    max: 1,
    connectionTimeoutMillis: 10000,
});

pool.connect()
    .then(async (client) => {
        console.log('\n✅ Connection Successful!');

        // Test 1: Get current time
        console.log('\n📊 Test 1: SELECT NOW()');
        const timeResult = await client.query('SELECT NOW()');
        console.log('   Result:', timeResult.rows[0].now);

        // Test 2: Check if tasks table exists
        console.log('\n📊 Test 2: Check if "tasks" table exists');
        const tableCheck = await client.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'tasks'
            );
        `);

        const tableExists = tableCheck.rows[0].exists;
        if (tableExists) {
            console.log('   ✅ Table "tasks" exists');

            // Test 3: Count tasks
            console.log('\n📊 Test 3: Count tasks in database');
            const countResult = await client.query('SELECT COUNT(*) FROM tasks');
            console.log('   Total tasks:', countResult.rows[0].count);

            // Test 4: Get sample tasks
            console.log('\n📊 Test 4: Get sample tasks (max 3)');
            const tasksResult = await client.query('SELECT * FROM tasks LIMIT 3');
            if (tasksResult.rows.length > 0) {
                console.log('   Sample tasks:');
                tasksResult.rows.forEach((task, idx) => {
                    console.log(`   ${idx + 1}. ${task.title} (ID: ${task.id})`);
                });
            } else {
                console.log('   ℹ️  No tasks found in database');
            }
        } else {
            console.log('   ❌ Table "tasks" does NOT exist');
            console.log('   💡 You need to run: npm run prisma:migrate');
        }

        client.release();
        await pool.end();

        console.log('\n' + '='.repeat(60));
        console.log('✅ All tests completed successfully!');
        console.log('='.repeat(60));
        console.log('\n💡 Your database connection is working correctly.');
        console.log('   You can now start your server with: npm run dev');
        console.log('');

        process.exit(0);
    })
    .catch((err) => {
        console.log('\n' + '='.repeat(60));
        console.error('❌ Connection Failed!');
        console.log('='.repeat(60));

        console.error('\n🔴 Error Details:');
        console.error('   Code:', err.code);
        console.error('   Message:', err.message);

        console.log('\n💡 Common Solutions:');

        if (err.code === '28P01') {
            console.log('   ❌ Authentication Failed (28P01)');
            console.log('   → Your database password is incorrect');
            console.log('   → Go to Supabase Dashboard → Settings → Database');
            console.log('   → Get a new connection string with the correct password');
            console.log('   → Update DATABASE_URL in your .env file');
        } else if (err.code === 'ENOTFOUND') {
            console.log('   ❌ Host Not Found (ENOTFOUND)');
            console.log('   → Check your internet connection');
            console.log('   → Verify the hostname in DATABASE_URL is correct');
        } else if (err.code === 'ETIMEDOUT' || err.code === 'ECONNREFUSED') {
            console.log('   ❌ Connection Timeout');
            console.log('   → Check your firewall settings');
            console.log('   → Verify the port number (6543 for pooling, 5432 for direct)');
        } else {
            console.log('   → Check your DATABASE_URL in .env file');
            console.log('   → Ensure all credentials are correct');
            console.log('   → Try using the direct connection instead of pooling');
        }

        console.log('\n📝 For more help, see: DATABASE-FIX-GUIDE.md');
        console.log('');

        process.exit(1);
    });
