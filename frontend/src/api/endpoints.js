//ALL backend endpoints live here. If a path or field name differs in your backend, fix it in this file only.
import client from './client';

//---------- auth ----------
export const loginReq = (email, password) => client.post('/auth/login', { email, password });
export const registerReq = (username, email, password) =>
  client.post('/auth/register', { username, email, password });

//---------- posts ----------
export const getFeed = (sort, page, limit = 10) =>
  client.get('/posts', { params: { sort, page, limit } });
export const getPost = (id) => client.get(`/posts/${id}`);
export const createPost = (data) => client.post('/posts', data);
export const editPost = (id, data) => client.patch(`/posts/${id}`, data);
export const deletePost = (id) => client.delete(`/posts/${id}`);
export const getCommunityPosts = (communityId, page, limit = 10) =>
  client.get(`/posts/community/${communityId}`, { params: { page, limit } });

//---------- votes ----------
export const votePost = (postId, voteType) => client.put(`/posts/${postId}/vote`, { voteType });
export const removeVote = (postId) => client.delete(`/posts/${postId}/vote`);

//---------- comments ----------
export const getComments = (postId) =>
  client.get(`/posts/${postId}/comments`, { params: { limit: 100 } });
export const createComment = (postId, content, parentCommentId) =>
  client.post(`/posts/${postId}/comments`, { content, parentCommentId });
export const editComment = (postId, commentId, content) =>
  client.put(`/posts/${postId}/comments/${commentId}`, { content });
export const deleteComment = (postId, commentId) =>
  client.delete(`/posts/${postId}/comments/${commentId}`);

//---------- communities (paths are a guess: check communityRoutes.js) ----------
export const getCommunities = () => client.get('/communities');
export const createCommunity = (data) => client.post('/communities', data);
export const joinCommunity = (id) => client.post(`/communities/${id}/join`);
export const leaveCommunity = (id) => client.post(`/communities/${id}/leave`);

//---------- AI ----------
export const generateSummary = (postId) => client.post(`/ai/generate/${postId}`);
