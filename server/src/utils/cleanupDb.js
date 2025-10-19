import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

async function cleanupDatabase() {
  try {
    // Connect to MongoDB without specifying a database
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ Connected to MongoDB");
    console.log("📋 Listing all databases...\n");

    // Get admin database
    const adminDb = conn.connection.db.admin();
    const { databases } = await adminDb.listDatabases();

    console.log("Found databases:");
    databases.forEach((db, index) => {
      console.log(`${index + 1}. ${db.name} (${(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
    });

    // Check for databases with invalid names
    const invalidDbs = databases.filter(db => db.name.includes('/') || db.name.includes('\\'));
    
    if (invalidDbs.length > 0) {
      console.log("\n⚠️  Found databases with invalid characters:");
      invalidDbs.forEach(db => {
        console.log(`   - ${db.name}`);
      });
      console.log("\n💡 These databases need to be dropped manually using MongoDB shell:");
      console.log("   1. Open MongoDB shell: mongosh");
      console.log("   2. Use admin: use admin");
      invalidDbs.forEach(db => {
        console.log(`   3. Drop database: db.getSiblingDB('${db.name}').dropDatabase()`);
      });
    } else {
      console.log("\n✅ No databases with invalid characters found");
    }

    // Check if 'webauth' database exists
    const webauthDb = databases.find(db => db.name === 'webauth');
    if (webauthDb) {
      console.log("\n✅ 'webauth' database already exists");
    } else {
      console.log("\n⚠️  'webauth' database doesn't exist yet (will be created on first use)");
    }

    await mongoose.connection.close();
    console.log("\n✅ Cleanup check complete");
    process.exit(0);

  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

cleanupDatabase();
