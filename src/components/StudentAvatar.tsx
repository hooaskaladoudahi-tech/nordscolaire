import type { AvatarKey } from '../types/school';

interface StudentAvatarProps {
  name: string;
  avatarKey?: AvatarKey;
  size?: 'sm' | 'md' | 'lg';
}

export function StudentAvatar({ name, size = 'md' }: StudentAvatarProps) {
  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
        ? 'w-12 h-12 text-sm'
        : 'w-10 h-10 text-xs';

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      className={`${dims} rounded-lg border border-slate-200 bg-slate-100 text-slate-800 font-display font-semibold flex items-center justify-center shrink-0`}
      aria-label={name}
    >
      {initials || 'ÉL'}
    </div>
  );
}
