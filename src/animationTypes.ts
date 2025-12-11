export type SkinType = 'cherry' | 'lemon' | 'seven';
export type TrackType = 'idle' | 'land' | 'win';

export interface AnimationState {
  currentSkin: SkinType;
  currentTrack: TrackType;
  isPlaying: boolean;
}

export const SKINS: SkinType[] = ['cherry', 'lemon', 'seven'];
export const TRACKS: TrackType[] = ['idle', 'land', 'win'];

export function createAnimationState(): AnimationState {
  return {
    currentSkin: 'cherry',
    currentTrack: 'land', 
    isPlaying: true
  };
}

export function getNextSkin(current: SkinType): SkinType {
  const currentIndex = SKINS.indexOf(current);
  const nextIndex = (currentIndex + 1) % SKINS.length;
  return SKINS[nextIndex];
}

export function getNextTrack(current: TrackType): TrackType {
  const currentIndex = TRACKS.indexOf(current);
  const nextIndex = (currentIndex + 1) % TRACKS.length;
  return TRACKS[nextIndex];
}