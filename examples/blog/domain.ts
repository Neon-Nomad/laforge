
import { model, policy } from '../../forge/src/dsl';

// --- Models ---

export const User = model("User", {
  id: { type: "uuid", primaryKey: true, default: "uuid_generate_v4()" },
  tenantId: { type: "uuid", tenant: true },
  email: { type: "string" },
  role: { type: "string", default: "'user'" }, // e.g., 'user', 'admin'
  createdAt: { type: "datetime", default: "now()" },
});

export const Post = model("Post", {
  id: { type: "uuid", primaryKey: true, default: "uuid_generate_v4()" },
  tenantId: { type: "uuid", tenant: true },
  title: { type: "string" },
  content: { type: "text" },
  authorId: { type: "uuid" },
  published: { type: "boolean", default: "false" },
  createdAt: { type: "datetime", default: "now()" },
});

export const Comment = model("Comment", {
  id: { type: "uuid", primaryKey: true, default: "uuid_generate_v4()" },
  tenantId: { type: "uuid", tenant: true },
  content: { type: "text" },
  postId: { type: "uuid" },
  authorId: { type: "uuid" },
  createdAt: { type: "datetime", default: "now()" },
});


// --- Policies ---

// USER Policies
policy(User, "read", ({ user, record }) => {
  // Users can read their own profile, admins can read any.
  return record.id === user.id || user.role === 'admin';
});
policy(User, "update", ({ user, record }) => {
  // Users can only update their own profile.
  return record.id === user.id;
});
policy(User, "delete", ({ user, record }) => {
  // Only admins can delete users.
  return user.role === 'admin';
});


// POST Policies
policy(Post, "create", ({ user }) => {
  // Any authenticated user can create a post.
  return true;
});
policy(Post, "read", ({ user, record }) => {
  // Anyone can read a published post.
  // Authors can read their unpublished posts.
  // Admins can read anything.
  return record.published || record.authorId === user.id || user.role === 'admin';
});
policy(Post, "update", ({ user, record }) => {
  // Only the author can update their post.
  return record.authorId === user.id;
});
policy(Post, "delete", ({ user, record }) => {
  // The author or an admin can delete a post.
  return record.authorId === user.id || user.role === 'admin';
});


// COMMENT Policies
policy(Comment, "create", ({ user }) => {
  // Any authenticated user can create a comment.
  return true;
});
policy(Comment, "read", ({ user }) => {
  // Anyone can read comments.
  return true;
});
policy(Comment, "update", ({ user, record }) => {
  // Only the author can update their comment.
  return record.authorId === user.id;
});
policy(Comment, "delete", ({ user, record }) => {
  // The author or an admin can delete a comment.
  return record.authorId === user.id || user.role === 'admin';
});
