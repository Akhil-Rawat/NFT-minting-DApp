// Test your Pinata connection
// Run this in your browser console after setting up your JWT token

import PinataService from "../utils/pinata";

export async function testPinataConnection() {
  const pinataService = new PinataService();

  console.log("Testing Pinata connection...");

  try {
    const isConnected = await pinataService.testConnection();

    if (isConnected) {
      console.log("✅ Pinata connection successful!");
      console.log("JWT token is valid and Pinata API is accessible");
      return true;
    } else {
      console.log("❌ Pinata connection failed");
      console.log("Please check your JWT token in .env.local");
      return false;
    }
  } catch (error) {
    console.error("❌ Connection test error:", error);
    return false;
  }
}

// Usage: testPinataConnection();
