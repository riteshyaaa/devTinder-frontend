/**
 * Avatar — Displays user photo with initials fallback when no image is available.
 *
 * Features:
 * - Shows photo when photoUrl is provided and valid
 * - Falls back to colored initials circle when photo is missing or fails to load
 * - Deterministic background color based on user's name (consistent across renders)
 * - Online indicator dot (optional)
 * - Multiple sizes: xs, sm, md, lg, xl
 *
 * Props:
 * - firstName: string
 * - lastName: string (optional)
 * - photoUrl: string (optional)
 * - size: "xs" | "sm" | "md" | "lg" | "xl" (default: "md")
 * - isOnline: boolean (optional) — shows green dot
 * - className: string (optional) — additional classes
 */
import { useState } from "react";

const COLORS = ["bg-ember-700", "bg-teal-800", "bg-slate-700"];

const SIZE_CLASSES = {
  card: "w-full h-full text-7xl",
  tile: "w-full h-full text-2xl",
  xs: "w-8 h-8 text-xs",
  sm: "w-10 h-10 text-sm",
  md: "w-14 h-14 text-base",
  lg: "w-20 h-20 text-xl",
  xl: "w-28 h-28 text-2xl",
};

const ONLINE_DOT_SIZES = {
  xs: "w-2 h-2 border",
  sm: "w-2.5 h-2.5 border-[1.5px]",
  md: "w-3.5 h-3.5 border-2",
  lg: "w-4 h-4 border-2",
  xl: "w-5 h-5 border-2",
};

const Avatar = ({
  firstName = "",
  lastName = "",
  photoUrl,
  size = "md",
  isOnline,
  className = "",
}) => {
  const [failedUrl, setFailedUrl] = useState(null);
  const url = photoUrl?.trim();
  const fill = size === "card" || size === "tile";
  const shape = fill ? "" : "rounded-full";

  // Generate initials (max 2 characters)
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?";

  // Deterministic color based on name
  const colorIndex =
    (firstName.charCodeAt(0) || 0) + (lastName.charCodeAt(0) || 0);
  const bgColor = COLORS[colorIndex % COLORS.length];

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const dotSize = ONLINE_DOT_SIZES[size] || ONLINE_DOT_SIZES.md;

  const showImage = url && !url.includes("blank-profile-picture-973460") && url !== failedUrl;

  return (
    <div className={`relative flex-shrink-0 ${sizeClass} ${className}`}>
      {showImage ? (
        <img
          src={url}
          draggable={false}
          alt={`${firstName} ${lastName}'s profile photo`}
          className={`block w-full h-full ${shape} object-cover object-center`}
          onError={() => setFailedUrl(url)}
          loading="lazy"
        />
      ) : (
        <div
          className={`w-full h-full ${bgColor} ${shape} flex items-center justify-center text-white font-bold select-none`}
          role="img" aria-label={`${firstName} ${lastName}'s avatar`}
        >
          {initials}
        </div>
      )}

      {/* Online indicator dot */}
      {typeof isOnline === "boolean" && (
        <span
          className={`absolute bottom-0 right-0 ${dotSize} rounded-full border-base-200 ${
            isOnline ? "bg-success" : "bg-base-content/30"
          }`}
          role="img" aria-label={isOnline ? "Online" : "Offline"}
        />
      )}
    </div>
  );
};

export default Avatar;
