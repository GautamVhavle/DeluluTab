import type { IconType } from 'react-icons'
import {
  FaAmazon,
  FaBagShopping,
  FaBook,
  FaBookmark,
  FaBrain,
  FaBriefcase,
  FaCode,
  FaCompass,
  FaComment,
  FaDiscord,
  FaEnvelope,
  FaGamepad,
  FaGithub,
  FaGlobe,
  FaGoogle,
  FaHeart,
  FaLinkedin,
  FaMusic,
  FaNewspaper,
  FaReddit,
  FaRobot,
  FaSpotify,
  FaStackOverflow,
  FaStar,
  FaTwitch,
  FaVideo,
  FaWandMagicSparkles,
  FaWikipediaW,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import { MdStars } from 'react-icons/md'

export const ICONS: Record<string, IconType> = {
  globe: FaGlobe,
  sparkles: FaWandMagicSparkles,
  github: FaGithub,
  youtube: FaYoutube,
  reddit: FaReddit,
  x: FaXTwitter,
  chatgpt: FaRobot,
  claude: FaBrain,
  gemini: MdStars,
  perplexity: FaCompass,
  google: FaGoogle,
  mail: FaEnvelope,
  linkedin: FaLinkedin,
  discord: FaDiscord,
  twitch: FaTwitch,
  spotify: FaSpotify,
  stackoverflow: FaStackOverflow,
  amazon: FaAmazon,
  wikipedia: FaWikipediaW,
  news: FaNewspaper,
  bookmark: FaBookmark,
  code: FaCode,
  star: FaStar,
  heart: FaHeart,
  music: FaMusic,
  video: FaVideo,
  gamepad: FaGamepad,
  shopping: FaBagShopping,
  book: FaBook,
  work: FaBriefcase,
  chat: FaComment,
}

export const ICON_NAMES = Object.keys(ICONS)

export const isImageUrl = (icon: string) => /^(https?:|data:image\/)/i.test(icon)

/** Which source a shortcut icon should prefer: an explicit image or preset always beats the automatic favicon. */
export function shortcutIconKind(icon: string, url: string): 'image' | 'preset' | 'logo' | 'globe' {
  if (isImageUrl(icon)) return 'image'
  if (icon && ICONS[icon]) return 'preset'
  if (url.trim()) return 'logo'
  return 'globe'
}

