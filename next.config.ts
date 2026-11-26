import type { NextConfig } from 'next';

// Next.js nie wysyła danych o użyciu na zewnątrz.
process.env.NEXT_TELEMETRY_DISABLED = '1';

const config: NextConfig = {
  // Next nie dopisuje własnych instrukcji do AGENTS.md ani CLAUDE.md.
  agentRules: false,
  poweredByHeader: false,
};

export default config;
