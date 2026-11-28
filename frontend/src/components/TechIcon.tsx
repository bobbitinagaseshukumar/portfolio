import React from 'react';
import {
  Code,
  Terminal,
  Layers,
  Database,
  Cpu,
  Wrench,
  GitBranch,
  Globe,
  Coffee,
  Server,
  FileCode,
  Layout,
  Palette,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

interface TechIconProps {
  iconKey?: string;
  iconUrl?: string;
  name?: string;
  className?: string;
  size?: number;
}

const ICON_MAP: Record<string, LucideIcon> = {
  python: Terminal,
  java: Coffee,
  javascript: FileCode,
  js: FileCode,
  html: Layout,
  html5: Layout,
  css: Palette,
  css3: Palette,
  react: Layers,
  nodejs: Server,
  node: Server,
  sql: Database,
  postgresql: Database,
  postgres: Database,
  supabase: Database,
  git: GitBranch,
  github: GitBranch,
  threejs: Sparkles,
  code: Code,
  terminal: Terminal,
  layers: Layers,
  database: Database,
  cpu: Cpu,
  wrench: Wrench,
  globe: Globe,
  sparkles: Sparkles,
};

export const TechIcon: React.FC<TechIconProps> = ({
  iconKey = 'code',
  iconUrl,
  name = 'Technology',
  className = 'text-emerald-400',
  size = 20,
}) => {
  if (iconUrl) {
    return (
      <img
        src={iconUrl}
        alt={name}
        title={name}
        style={{ width: size, height: size }}
        className="object-contain"
        onError={(e) => {
          (e.currentTarget as HTMLElement).style.display = 'none';
        }}
      />
    );
  }

  const normalized = iconKey.toLowerCase().replace(/[^a-z0-9]/g, '');
  const ResolvedIcon = ICON_MAP[normalized] || ICON_MAP[iconKey.toLowerCase()] || Code;

  return (
    <span title={name} className="inline-flex items-center justify-center">
      <ResolvedIcon size={size} className={className} />
    </span>
  );
};

export default TechIcon;
