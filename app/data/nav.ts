import { HiOutlineHome, HiOutlineUserCircle, HiOutlineSquares2X2, HiOutlineNewspaper, HiOutlineChatBubbleLeftRight, HiOutlineMoon } from "react-icons/hi2";
import type { IconType } from "react-icons";

export type NavLink = { title: string; href: string; icon: IconType };

// Single source of truth for links, mobile navigation and gestures.
export const navLinks: NavLink[] = [
  { title: "Home", href: "/", icon: HiOutlineHome },
  { title: "About", href: "/about", icon: HiOutlineUserCircle },
  { title: "Projects", href: "/projects", icon: HiOutlineSquares2X2 },
  { title: "Blog", href: "/blog", icon: HiOutlineNewspaper },
  { title: "Quotes", href: "/quotes", icon: HiOutlineChatBubbleLeftRight },
  { title: "After Hours", href: "/after-hours", icon: HiOutlineMoon },
];
