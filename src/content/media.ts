import heroLanding from '@/src/assets/images/hero_landing_woman_dog_1798657375823.jpg';
import heroOwner from '@/src/assets/images/hero_owner_man_dog_1798657375935.jpg';
import heroWalker from '@/src/assets/images/hero_walker_group_dogs_1798657376104.jpg';
import caretakerPuppy from '@/src/assets/images/caretaker_with_puppy_1798657377117.jpg';
import corgiPortrait from '@/src/assets/images/happy_corgi_portrait_1798657377048.jpg';
import womanHomeDog from '@/src/assets/images/woman_cuddling_dog_home_1798657377746.jpg';

/**
 * Centralized verified local photography assets for HopGo marketing pages,
 * phone mockups, and authentication screens.
 * Static ES imports ensure Vite rewrites URLs properly for both root hosts and
 * GitHub Pages repository subpaths.
 */
export const MEDIA = {
  heroLanding,
  heroOwner,
  heroWalker,
  caretakerPuppy,
  corgiPortrait,
  womanHomeDog,
} as const;
