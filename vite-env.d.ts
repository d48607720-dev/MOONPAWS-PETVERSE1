/// <reference types="vite/client" />
interface Window { Telegram?: { WebApp?: { initData: string; ready(): void; expand(): void; disableVerticalSwipes?(): void; colorScheme?: string; HapticFeedback?: { impactOccurred(style: string): void } } } }
