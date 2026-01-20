import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function scrollBarClassNames() {
  return 'scrollbar-thin scrollbar-thumb-border hover:scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 dark:hover:scrollbar-thumb-gray-600 scrollbar-track-transparent scrollbar-thumb-rounded-full';
}
