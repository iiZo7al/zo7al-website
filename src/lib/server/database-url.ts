/**
 * pg already treats these SSL modes as verify-full and warns on every cold start that a
 * future version will weaken them. Naming verify-full keeps today's strict behaviour.
 */
export function databaseUrl(): string {
  return (process.env.DATABASE_URL ?? "").replace(/([?&]sslmode=)(?:prefer|require|verify-ca)(?=&|$)/, "$1verify-full");
}
