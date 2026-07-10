import { db, state } from "../data/store.js";
import { postImageUrl } from "./format.js";

export function getUser(id) {
  return db.users.find((user) => user.id === id);
}

export function getPost(id) {
  return db.posts.find((post) => post.id === id);
}

export function postComments(postId) {
  return db.comments
    .filter((comment) => comment.postId === postId)
    .sort((a, b) => new Date(a.criadoEm) - new Date(b.criadoEm));
}

export function targetLikes(targetId) {
  return db.likes.filter((like) => like.targetId === targetId);
}

export function likedByCurrentUser(targetId) {
  return db.likes.some((like) => like.targetId === targetId && like.userId === state.currentUserId);
}

export function isFollowing(from, to) {
  return db.follows.some((follow) => follow.from === from && follow.to === to);
}

export function followersOf(userId) {
  return db.follows
    .filter((follow) => follow.to === userId)
    .map((follow) => getUser(follow.from))
    .filter(Boolean);
}

export function followingOf(userId) {
  return db.follows
    .filter((follow) => follow.from === userId)
    .map((follow) => getUser(follow.to))
    .filter(Boolean);
}

export function commentsByUser(userId) {
  return db.comments
    .filter((comment) => comment.authorId === userId)
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
}

export function engagementScore(post) {
  return targetLikes(post.id).length * 2 + postComments(post.id).length * 3;
}

export function feedPosts() {
  const followedIds = db.follows
    .filter((follow) => follow.from === state.currentUserId)
    .map((follow) => follow.to);

  const list = db.posts.filter((post) => post.authorId === state.currentUserId || followedIds.includes(post.authorId));

  if (state.feedMode === "engajamento") {
    return list.sort((a, b) => engagementScore(b) - engagementScore(a) || new Date(b.criadoEm) - new Date(a.criadoEm));
  }

  return list.sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
}

export function userSnapshot(userId) {
  return {
    posts: db.posts.filter((post) => post.authorId === userId).length,
    followers: db.follows.filter((follow) => follow.to === userId).length,
    following: db.follows.filter((follow) => follow.from === userId).length
  };
}

export function profilePosts(userId) {
  return db.posts
    .filter((post) => post.authorId === userId)
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
}

export function searchUsers(term) {
  const normalized = String(term || "").trim().toLocaleLowerCase("pt-BR");
  if (!normalized) return db.users;

  return db.users.filter((user) => (
    [user.nome, user.username, user.email, user.cidade]
      .some((value) => String(value || "").toLocaleLowerCase("pt-BR").includes(normalized))
  ));
}

export { postImageUrl };
