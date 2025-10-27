import Image from 'next/image';
import type { SVGProps } from 'react';

// This URL needs to be whitelisted in next.config.ts if it's from an external domain.
// However, for Google Drive, it's often better to download and serve it locally or use a direct image link if possible.
// For now, let's use a placeholder approach that can be easily replaced.
// The direct link from Google Drive is tricky. Let's use a converted link.
const MAIN_LOGO_URL = "https://lh3.googleusercontent.com/d/1QnD3Cj24ZxtKlJnflaEAmbtgVzytOdaf";

export function AppLogo(props: { className?: string }) {
  return (
    <Image 
      src={MAIN_LOGO_URL} 
      alt="Adventist Youth Junior Club Management System Logo"
      width={40}
      height={40}
      className={props.className}
      unoptimized // Required for some external image URLs
    />
  );
}
