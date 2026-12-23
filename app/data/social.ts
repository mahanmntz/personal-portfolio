import { FaGithub, FaInstagram, FaLinkedinIn, FaSteam, FaTelegramPlane } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

// One source for the home page and global footer. All icons are local SVGs.
export const socialLinks = [
  { id: 1, name: "GitHub", url: "https://github.com/mahanmntz", icon: FaGithub, status: "social" },
  { id: 2, name: "X", url: "https://x.com/mahanmontazerie", icon: FaXTwitter, status: "social" },
  { id: 3, name: "LinkedIn", url: "https://linkedin.com/in/mahanmntz", icon: FaLinkedinIn, status: "social" },
  { id: 4, name: "Instagram", url: "https://instagram.com/mahanmntz", icon: FaInstagram, status: "social" },
  { id: 5, name: "Steam", url: "https://steamcommunity.com/id/mahanmntz", icon: FaSteam, status: "social" },
  { id: 11, name: "Telegram", url: "https://t.me/mahanmntz", icon: FaTelegramPlane, status: "social" },
];
