import mongoose from "mongoose";

let connectionPromise = null;
let reconnectTimer = null;

/**
 * Returns true if MongoDB is in a ready/connected state
 */
export const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * Get human-readable connection state
 */
export const getDbState = () => {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] || "unknown";
};

/**
 * Schedule automated background reconnection if disconnected
 */
export const scheduleReconnect = () => {
  if (reconnectTimer || mongoose.connection.readyState === 1) return;
  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;
    if (mongoose.connection.readyState !== 1) {
      console.log("[MongoDB Auto-Reconnect] Background connection retry initiated...");
      const connected = await connectDB();
      if (!connected && mongoose.connection.readyState !== 1) {
        scheduleReconnect();
      }
    }
  }, 15000);
  reconnectTimer.unref?.();
};

/**
 * Connect to MongoDB with robust connection pooling, IPv4 forcing,
 * and reasonable serverSelectionTimeoutMS to prevent indefinite hangs
 * on restricted college/institutional Wi-Fi networks.
 */
export const connectDB = async () => {
  // If already connected, do not re-initiate
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  // Prevent multiple concurrent connection attempts by reusing in-flight promise
  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("[MongoDB FATAL] MONGODB_URI is not defined in environment variables.");
    return false;
  }

  // Mask credentials for safe diagnostic logging
  const maskedUri = uri.replace(/mongodb(?:\+srv)?:\/\/([^:]+):([^@]+)@/, "mongodb+srv://$1:****@");

  const startTime = Date.now();

  const promise = (async () => {
    try {
      console.log(`[MongoDB] Initializing database connection (${maskedUri})...`);

      // Mongoose connection options engineered for college networks & Atlas resilience
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000, // 8s timeout: fails fast rather than hanging the browser
        socketTimeoutMS: 30000,
        maxPoolSize: 10, // Maintain up to 10 socket connections
        minPoolSize: 2,  // Pre-warm 2 sockets to eliminate cold-start query latency
        family: 4,       // Force IPv4: avoids IPv6 AAAA DNS resolution delays on institutional Wi-Fi
        connectTimeoutMS: 10000,
      });

      const duration = Date.now() - startTime;
      console.log(
        `[MongoDB] Connected successfully in ${duration}ms! Host: ${conn.connection.host} | Database: ${conn.connection.name}`
      );
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      return true;
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`[MongoDB] Connection failed after ${duration}ms: ${error.message}`);
      console.error(
        `[MongoDB Diagnostic] Note for college Wi-Fi: If DNS SRV query or port 27017 is restricted by the campus firewall, MongoDB Atlas may timeout.`
      );
      scheduleReconnect();
      return false;
    }
  })();

  connectionPromise = promise.finally(() => {
    connectionPromise = null;
  });

  return connectionPromise;
};

// Event listeners for proactive health tracking and automated reconnect resilience
mongoose.connection.on("connected", () => {
  console.log("[MongoDB Event] Database state: CONNECTED");
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
});

mongoose.connection.on("error", (err) => {
  console.error(`[MongoDB Event] Connection error: ${err.message}`);
});

mongoose.connection.on("disconnected", () => {
  console.warn("[MongoDB Event] Database state: DISCONNECTED. Mongoose will automatically reconnect when database becomes reachable.");
  scheduleReconnect();
});
