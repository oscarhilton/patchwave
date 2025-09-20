/**
 * Application initialization
 * This file should be imported early in the application lifecycle
 */

import { initializeApp } from "./startup";

// Initialize application on import
let initialized = false;

export function ensureInitialized(): void {
  if (!initialized) {
    initializeApp();
    initialized = true;
  }
}

// Auto-initialize in non-test environments
if (process.env.NODE_ENV !== "test") {
  ensureInitialized();
}
