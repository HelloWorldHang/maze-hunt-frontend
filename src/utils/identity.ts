import type { PlayerIdentity } from '../types/game';

const IDENTITY_KEY = 'mazehunt_identity';

const CUTE_NAMES = [
  '小迷路', '探险喵', '迷宫兔', '勇气熊', '闪电鼠',
  '星星猫', '月亮兔', '太阳熊', '彩虹鱼', '糖果狗',
  '布丁猪', '棉花羊', '果冻鸭', '奶茶狐', '饼干猴',
];

function generateNickname(): string {
  return CUTE_NAMES[Math.floor(Math.random() * CUTE_NAMES.length)];
}

function generateUserId(): string {
  return 'guest_' + Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
}

function generateAvatarId(): number {
  return Math.floor(Math.random() * 8) + 1;
}

export function getStoredIdentity(): PlayerIdentity | null {
  try {
    const stored = sessionStorage.getItem(IDENTITY_KEY);
    if (stored) {
      return JSON.parse(stored) as PlayerIdentity;
    }
  } catch {
    // ignore parse errors
  }
  return null;
}

export function createIdentity(): PlayerIdentity {
  const identity: PlayerIdentity = {
    userId: generateUserId(),
    nickname: generateNickname(),
    avatarId: generateAvatarId(),
  };
  sessionStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
  return identity;
}

export function getOrCreateIdentity(): PlayerIdentity {
  return getStoredIdentity() || createIdentity();
}

export function updateNickname(nickname: string): PlayerIdentity {
  const identity = getOrCreateIdentity();
  identity.nickname = nickname;
  sessionStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
  return identity;
}
