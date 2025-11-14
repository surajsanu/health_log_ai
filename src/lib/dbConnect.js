import mongoose, { connect } from "mongoose";


const connection = {};
async function dbConnect() {
    if (connection.isConnected) {
        // Use existing database connection if already established to avoid multiple connections and network overhead
        console.log("Already connected to database");
        return;
    }
    
    try {
        const db = await mongoose.connect(process.env.MONGODB_URI || "", {
            useNewUrlParser: true,
            useUnifiedTopology: true,   
        })

        connection.isConnected = db.connections[0].readyState;
        console.log("Connected to database successfully");
    } catch (error) {
        console.error('Database connection failed:', error);

        // Graceful exit in case of a connection error
        process.exit(1);
    }
}

export default dbConnect;