// Avatars: "Avataaars" by Pablo Stanley (free for personal and commercial use), drawn with DiceBear (MIT).
import { createAvatar } from 'https://cdn.jsdelivr.net/npm/@dicebear/core@9.4.3/+esm';
import * as avataaars from 'https://cdn.jsdelivr.net/npm/@dicebear/avataaars@9.4.3/+esm';

export function render(json) {
  return createAvatar(avataaars, JSON.parse(json)).toString();
}
