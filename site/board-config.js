/* Leaderboard settings. The leaderboard stays off until the first four are filled in.
   The key must be the PUBLISHABLE one (it starts sb_publishable_). This file is public:
   never put a key that starts sb_secret_, a service_role key or a password here. */
window.BOARD_CONFIG = {
  url: "",      // Project URL, like https://abcdefgh.supabase.co
  key: "",      // Publishable key, like sb_publishable_...
  owner: "",    // Name parents see as the person responsible, like Arena Agency Games
  contact: "",  // Email address parents can write to
  region: "London"  // Where the Supabase project is kept
};
