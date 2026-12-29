import type { NextConfig } from "next";

// Keep Next.js from appending generated instructions to AGENTS.md.
const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
