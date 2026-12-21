// Entry point of the shared package.
// Everything exported here can be imported as: import { ... } from "@wellnest/shared"

export const WELLNEST_TEST_CONSTANT = "wellnest-shared-ok";

export * from "./constants";
export * from "./schemas/auth";
export * from "./schemas/doctor";
export * from "./schemas/slot";
export * from "./schemas/appointment";
export * from "./schemas/admin";
export * from "./schemas/payment";
export * from "./schemas/review";
export * from "./schemas/contact";
export * from "./schemas/assistant";
export * from "./schemas/upload";
