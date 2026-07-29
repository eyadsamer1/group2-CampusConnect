// Seed data for the mock data layer.
// Mirrors the Milestone 1 PostgreSQL schema & seed data (users, communities,
// memberships, posts, comments, interactions) so the shape here matches what
// the real Express/Postgres API will eventually return.
//
// NOTE: password fields here are plain-text placeholders for the mock layer
// only. The real backend will hash these with bcrypt (see SRS NFR-3) — the
// frontend never assumes anything about how the hash is produced.

export const seedData = {
  users: [
    { id: 1, username: "salahh", email: "salah.hussein@giu.edu", password: "password123", is_admin: false, created_at: "2026-06-20T09:00:00.000Z" },
    { id: 2, username: "nadeen_e", email: "nadeen.elnagar@giu.edu", password: "password123", is_admin: false, created_at: "2026-06-20T09:05:00.000Z" },
    { id: 3, username: "youssef.a", email: "youssef.attia@giu.edu", password: "password123", is_admin: false, created_at: "2026-06-20T09:10:00.000Z" },
    { id: 4, username: "youssef.h", email: "youssef.hewedy@giu.edu", password: "password123", is_admin: false, created_at: "2026-06-20T09:15:00.000Z" },
    { id: 5, username: "eyad_morsi", email: "eyad.morsi@giu.edu", password: "password123", is_admin: false, created_at: "2026-06-20T09:20:00.000Z" },
    { id: 6, username: "abdo_saber", email: "abdelrahman.saber@giu.edu", password: "password123", is_admin: false, created_at: "2026-06-20T09:25:00.000Z" },
    { id: 7, username: "wassem_e", email: "wassem.elshafaii@giu.edu", password: "password123", is_admin: false, created_at: "2026-06-20T09:30:00.000Z" },
    { id: 8, username: "admin_mona", email: "mona.admin@giu.edu", password: "adminpass", is_admin: true, created_at: "2026-06-20T09:35:00.000Z" },
  ],

  communities: [
    { id: 1, name: "CS Class of 2027", description: "Year group for Computer Science students graduating in 2027.", created_at: "2026-06-01T09:00:00.000Z" },
    { id: 2, name: "Robotics Club", description: "For students building and competing with robots.", created_at: "2026-06-01T09:00:00.000Z" },
    { id: 3, name: "Study Circle: Algorithms", description: "Weekly study group working through algorithms coursework together.", created_at: "2026-06-01T09:00:00.000Z" },
    { id: 4, name: "GIU Football Fans", description: "Community for students who follow and play football on campus.", created_at: "2026-06-01T09:00:00.000Z" },
    { id: 5, name: "Photography Society", description: "Sharing and critiquing photos taken around campus and beyond.", created_at: "2026-06-01T09:00:00.000Z" },
  ],

  memberships: [
    { id: 1, user_id: 1, community_id: 1, joined_at: "2026-07-12T10:00:00.000Z" },
    { id: 2, user_id: 1, community_id: 3, joined_at: "2026-07-13T10:00:00.000Z" },
    { id: 3, user_id: 2, community_id: 1, joined_at: "2026-07-12T10:00:00.000Z" },
    { id: 4, user_id: 2, community_id: 4, joined_at: "2026-07-15T10:00:00.000Z" },
    { id: 5, user_id: 3, community_id: 2, joined_at: "2026-07-10T10:00:00.000Z" },
    { id: 6, user_id: 3, community_id: 3, joined_at: "2026-07-10T10:00:00.000Z" },
    { id: 7, user_id: 4, community_id: 1, joined_at: "2026-07-11T10:00:00.000Z" },
    { id: 8, user_id: 4, community_id: 2, joined_at: "2026-07-11T10:00:00.000Z" },
    { id: 9, user_id: 4, community_id: 5, joined_at: "2026-07-16T10:00:00.000Z" },
    { id: 10, user_id: 5, community_id: 3, joined_at: "2026-07-13T10:00:00.000Z" },
    { id: 11, user_id: 6, community_id: 4, joined_at: "2026-07-15T10:00:00.000Z" },
    { id: 12, user_id: 7, community_id: 1, joined_at: "2026-07-16T10:00:00.000Z" },
    { id: 13, user_id: 7, community_id: 5, joined_at: "2026-07-16T10:00:00.000Z" },
  ],

  posts: [
    { id: 1, title: "Welcome to the 2027 year group!", body: "Excited to kick off this community — introduce yourselves below.", user_id: 1, community_id: 1, created_at: "2026-07-12T11:00:00.000Z" },
    { id: 2, title: "Anyone free for a study session tonight?", body: "Working through dynamic programming, could use company.", user_id: 3, community_id: 3, created_at: "2026-07-14T18:00:00.000Z" },
    { id: 3, title: "Robotics Club recruitment starts next week", body: "We are looking for new members for the spring competition team.", user_id: 3, community_id: 2, created_at: "2026-07-15T12:00:00.000Z" },
    { id: 4, title: "Match day recap", body: "GIU beat the visiting team 3-1 yesterday, great atmosphere.", user_id: 6, community_id: 4, created_at: "2026-07-19T09:00:00.000Z" },
    { id: 5, title: "Best campus spots for photos", body: "Sharing a few of my favorite locations for evening shots.", user_id: 7, community_id: 5, created_at: "2026-07-20T17:00:00.000Z" },
    { id: 6, title: "Big-O cheat sheet", body: "Made a quick reference sheet for common complexity classes, happy to share.", user_id: 5, community_id: 3, created_at: "2026-07-21T14:00:00.000Z" },
  ],

  comments: [
    { id: 1, body: "Welcome everyone, looking forward to a great year!", user_id: 2, post_id: 1, created_at: "2026-07-12T12:00:00.000Z" },
    { id: 2, body: "Count me in for tonight, what time works?", user_id: 5, post_id: 2, created_at: "2026-07-14T18:30:00.000Z" },
    { id: 3, body: "Sending you the sheet, this will help a lot.", user_id: 3, post_id: 6, created_at: "2026-07-21T15:00:00.000Z" },
    { id: 4, body: "Great recap, wish I could have been there.", user_id: 2, post_id: 4, created_at: "2026-07-19T10:00:00.000Z" },
    { id: 5, body: "These are gorgeous, what camera do you use?", user_id: 4, post_id: 5, created_at: "2026-07-20T18:00:00.000Z" },
    { id: 6, body: "Signing up for the recruitment session!", user_id: 4, post_id: 3, created_at: "2026-07-15T13:00:00.000Z" },
  ],

  // interaction_type is one of: 'joined' | 'viewed' | 'commented'
  // exactly one of community_id / post_id is set, matching the Milestone 1
  // interaction_target_check constraint.
  interactions: [
    { id: 1, user_id: 1, community_id: 1, post_id: null, interaction_type: "joined", created_at: "2026-07-12T10:00:00.000Z" },
    { id: 2, user_id: 1, community_id: 3, post_id: null, interaction_type: "joined", created_at: "2026-07-13T10:00:00.000Z" },
    { id: 3, user_id: 1, community_id: null, post_id: 2, interaction_type: "viewed", created_at: "2026-07-14T19:00:00.000Z" },
    { id: 4, user_id: 2, community_id: 1, post_id: null, interaction_type: "joined", created_at: "2026-07-12T10:00:00.000Z" },
    { id: 5, user_id: 2, community_id: 4, post_id: null, interaction_type: "joined", created_at: "2026-07-15T10:00:00.000Z" },
    { id: 6, user_id: 2, community_id: null, post_id: 1, interaction_type: "commented", created_at: "2026-07-12T12:00:00.000Z" },
    { id: 7, user_id: 2, community_id: null, post_id: 4, interaction_type: "viewed", created_at: "2026-07-19T09:30:00.000Z" },
    { id: 8, user_id: 3, community_id: 2, post_id: null, interaction_type: "joined", created_at: "2026-07-10T10:00:00.000Z" },
    { id: 9, user_id: 3, community_id: 3, post_id: null, interaction_type: "joined", created_at: "2026-07-10T10:00:00.000Z" },
    { id: 10, user_id: 3, community_id: null, post_id: 6, interaction_type: "commented", created_at: "2026-07-21T15:00:00.000Z" },
    { id: 11, user_id: 4, community_id: 1, post_id: null, interaction_type: "joined", created_at: "2026-07-11T10:00:00.000Z" },
    { id: 12, user_id: 4, community_id: 2, post_id: null, interaction_type: "joined", created_at: "2026-07-11T10:00:00.000Z" },
    { id: 13, user_id: 4, community_id: 5, post_id: null, interaction_type: "joined", created_at: "2026-07-16T10:00:00.000Z" },
    { id: 14, user_id: 4, community_id: null, post_id: 3, interaction_type: "commented", created_at: "2026-07-15T13:00:00.000Z" },
    { id: 15, user_id: 4, community_id: null, post_id: 5, interaction_type: "commented", created_at: "2026-07-20T18:00:00.000Z" },
    { id: 16, user_id: 5, community_id: 3, post_id: null, interaction_type: "joined", created_at: "2026-07-13T10:00:00.000Z" },
    { id: 17, user_id: 5, community_id: null, post_id: 2, interaction_type: "commented", created_at: "2026-07-14T18:30:00.000Z" },
    { id: 18, user_id: 5, community_id: null, post_id: 6, interaction_type: "viewed", created_at: "2026-07-21T20:00:00.000Z" },
    { id: 19, user_id: 6, community_id: 4, post_id: null, interaction_type: "joined", created_at: "2026-07-15T10:00:00.000Z" },
    { id: 20, user_id: 6, community_id: null, post_id: 4, interaction_type: "viewed", created_at: "2026-07-19T09:30:00.000Z" },
    { id: 21, user_id: 7, community_id: 1, post_id: null, interaction_type: "joined", created_at: "2026-07-16T10:00:00.000Z" },
    { id: 22, user_id: 7, community_id: 5, post_id: null, interaction_type: "joined", created_at: "2026-07-16T10:00:00.000Z" },
    { id: 23, user_id: 7, community_id: null, post_id: 5, interaction_type: "viewed", created_at: "2026-07-20T19:00:00.000Z" },
  ],
};
