import {
  Award,
  Baby,
  BadgeCheck,
  Banknote,
  Briefcase,
  Building,
  Calendar,
  Camera,
  Car,
  CreditCard,
  Droplet,
  FileText,
  Flag,
  Folder,
  GraduationCap,
  Heart,
  HeartPulse,
  House,
  IdCard,
  Landmark,
  Mail,
  MapPin,
  Phone,
  Plane,
  Receipt,
  Shield,
  ShieldCheck,
  Stethoscope,
  User,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { siViber, siWhatsapp } from "simple-icons";

/** The vault data only stores a generic icon name; the glyphs live here. */
const ICONS: Record<string, LucideIcon> = {
  award: Award,
  baby: Baby,
  "badge-check": BadgeCheck,
  banknote: Banknote,
  briefcase: Briefcase,
  building: Building,
  calendar: Calendar,
  camera: Camera,
  car: Car,
  "credit-card": CreditCard,
  droplet: Droplet,
  "file-text": FileText,
  flag: Flag,
  folder: Folder,
  "graduation-cap": GraduationCap,
  heart: Heart,
  "heart-pulse": HeartPulse,
  house: House,
  "id-card": IdCard,
  landmark: Landmark,
  mail: Mail,
  "map-pin": MapPin,
  phone: Phone,
  plane: Plane,
  receipt: Receipt,
  shield: Shield,
  "shield-check": ShieldCheck,
  stethoscope: Stethoscope,
  user: User,
  "user-round": UserRound,
  users: Users,
};

export function VaultIcon({ name, className }: { name?: string; className?: string }) {
  const brand = name === "whatsapp" ? siWhatsapp : name === "viber" ? siViber : null;
  if (brand) {
    return (
      <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d={brand.path} />
      </svg>
    );
  }
  const Glyph = ICONS[name ?? ""] ?? FileText;
  return <Glyph aria-hidden className={className} />;
}

/** Small inline flag (no emoji, so it renders the same on every OS). */
export function CountryFlag({ code }: { code: string }) {
  if (code !== "PH") return null;
  return (
    <svg
      role="img"
      aria-label="Philippines"
      viewBox="0 0 24 16"
      className="inline-block h-3 w-[18px] rounded-[2px] align-[-1px]"
    >
      <rect width="24" height="8" fill="#0038a8" />
      <rect y="8" width="24" height="8" fill="#ce1126" />
      <path d="M0 0 13 8 0 16Z" fill="#fff" />
      <circle cx="4" cy="8" r="1.6" fill="#fcd116" />
    </svg>
  );
}
