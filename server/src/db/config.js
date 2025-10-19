import mongoose from "mongoose";
import { DB_NAME } from "../contacts.js";

const ConnectDB = async () => {
  try {
    // Ensure DB_NAME doesn't contain any invalid characters
    const sanitizedDbName = DB_NAME.replace(/[\/\\]/g, '');
    
    const connectionString = `${process.env.MONGODB_URI}/${sanitizedDbName}`;
    console.log(`Connecting to MongoDB: ${connectionString}`);
    
    const conn = await mongoose.connect(connectionString, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log(`\n✅ MongoDB Connected Successfully`);
    console.log(`📦 Database: ${conn.connection.db.databaseName}`);
    console.log(`🌐 Host: ${conn.connection.host}`);
    console.log(`📊 Port: ${conn.connection.port}`);
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    console.error("Full error:", error);
    process.exit(1);
  }
};

const DisconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log("✅ MongoDB Disconnected");
  } catch (error) {
    console.error("❌ Error disconnecting from MongoDB:", error.message);
  }
};

export { ConnectDB, DisconnectDB };
