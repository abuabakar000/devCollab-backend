import mongoose from "mongoose"
import dns from "dns"

dns.setServers(['8.8.8.8', '8.8.4.4'])
dns.setDefaultResultOrder("ipv4first")

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

const connectDB = async () => {
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
            serverSelectionTimeoutMS: 15000,
        };

        console.log("Connecting to MongoDB...");
        cached.promise = mongoose.connect(process.env.MONGO_URI, opts).then((mongooseInstance) => {
            console.log(`MONGODB CONNECTED: ${mongooseInstance.connection.host}`);
            return mongooseInstance;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        console.error(`Database connection error: ${e.message}`);
        throw e;
    }

    return cached.conn;
}

export default connectDB;