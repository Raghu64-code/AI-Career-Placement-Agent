import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { isValidGmail, isValidPassword, normalizeEmail } from "../utils/validators.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Ensure .env is resolved reliably using absolute path based on import.meta.url / __dirname
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config(); // Secondary fallback

const maskEmail = (email) => (email ? email.replace(/(.{2})(.*)(@.*)/, "$1***$3") : "");

const seedAdmin = async () => {
  try {
    console.log("[Admin Seeder] Connecting to MongoDB...");
    await connectDB();

    // 4. Verify connected database name
    const dbName = mongoose.connection.name;
    console.log(`[Admin Seeder] Connected to database: '${dbName}'`);

    const adminName = process.env.ADMIN_NAME?.trim() || "CareerPilot Administrator";
    const adminEmailRaw = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmailRaw || !adminPassword) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env before seeding.");
    }

    const adminEmail = normalizeEmail(adminEmailRaw);
    const maskedEmail = maskEmail(adminEmail);

    if (!isValidGmail(adminEmail)) {
      console.error(
        `[Admin Seeder Error] ADMIN_EMAIL must be a valid @gmail.com address.`
      );
      await mongoose.disconnect();
      process.exit(1);
    }

    if (!isValidPassword(adminPassword)) {
      console.error("[Admin Seeder Error] ADMIN_PASSWORD must be at least 8 characters and contain letters and numbers.");
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log(`[Admin Seeder] Checking if account (${maskedEmail}) exists...`);

    // 3. Ensure idempotency & safety:
    const existingUser = await User.findOne({ email: adminEmail });

    if (existingUser) {
      // If the email exists with a non-admin role (e.g. student), stop and report conflict
      if (existingUser.role !== "admin") {
        console.error(
          `[Admin Seeder Conflict] An account with email (${maskedEmail}) already exists with role '${existingUser.role}'. Refusing to overwrite role or convert account. Operation aborted.`
        );
        await mongoose.disconnect();
        process.exit(1);
      }

      // If the admin already exists with role admin, do not create duplicate or overwrite password
      console.log(
        `[Admin Seeder Notice] Admin account (${maskedEmail}) already exists with role 'admin'. Preserving existing account and credentials without changes (idempotent).`
      );
      await mongoose.disconnect();
      process.exit(0);
    }

    // Account is confirmed missing. Create new administrator account.
    // 2. Password is passed plain here and hashed EXACTLY ONCE by User.pre("save") hook.
    console.log(`[Admin Seeder] Account is confirmed missing. Creating new administrative account...`);
    const newAdmin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "admin",
      isEmailVerified: true,
      isActive: true,
    });

    console.log(`[Admin Seeder] SUCCESS: Admin account created successfully!`);
    console.log("--------------------------------------------------");
    console.log("Admin Account Details:");
    console.log(`Name:            ${newAdmin.name}`);
    console.log(`Email:           ${maskedEmail}`);
    console.log(`Role:            ${newAdmin.role}`);
    console.log(`isEmailVerified: ${newAdmin.isEmailVerified}`);
    console.log(`isActive:        ${newAdmin.isActive}`);
    console.log("--------------------------------------------------");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("[Admin Seeder Error] Failed to seed admin user:", error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

seedAdmin();
