import Link from "next/link";
import { GraduationCap } from "lucide-react";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
  subtitle?: string;
}

export function BrandLogo({
  href = "/",
  size = "md",
  subtitle = "University Residence Portal",
}: BrandLogoProps) {
  const iconBox = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
  const textSize = size === "sm" ? "text-base" : "text-lg";

  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
    >
      <span
        className={`${iconBox} relative flex shrink-0 items-center justify-center bg-gradient-to-br from-purple-700 via-purple-800 to-violet-950 text-white shadow-sm shadow-purple-900/20 ring-1 ring-purple-500/30 transition-transform duration-200 group-hover:scale-105`}
      >
        <GraduationCap className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`${textSize} font-display font-bold tracking-tight text-slate-950`}
        >
          Room<span className="text-purple-700">Sync</span>
        </span>
        {subtitle && (
          <span className="mt-0.5 hidden text-[10px] font-medium tracking-wide text-slate-500 sm:inline">
            {subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}
