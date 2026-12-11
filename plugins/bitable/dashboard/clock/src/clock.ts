export const TIME_ZONE = 'Asia/Shanghai';
const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

/** Always render Beijing time, independently of the viewer's device time zone. */
export function formatClock(date: Date): string {
  const parts = Object.fromEntries(formatter.formatToParts(date).map(p => [p.type, p.value]));
  return `${parts.year}年${parts.month}月${parts.day}日 ${parts.hour}：${parts.minute}：${parts.second}`;
}

export function nextTickDelay(now: number): number {
  return 1000 - (now % 1000);
}

export type ClockConfig = {
  schemaVersion: 1;
  title: string;
  showTitle: boolean;
  theme: 'auto' | 'light' | 'dark';
  scale: 'auto' | 'small' | 'large';
};

export const defaults: ClockConfig = {
  schemaVersion: 1, title: '当前时间', showTitle: true, theme: 'auto', scale: 'auto',
};

export function normalizeConfig(value: unknown): ClockConfig {
  const v = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  return {
    schemaVersion: 1,
    title: typeof v.title === 'string' ? v.title.slice(0, 40) : defaults.title,
    showTitle: typeof v.showTitle === 'boolean' ? v.showTitle : defaults.showTitle,
    theme: v.theme === 'light' || v.theme === 'dark' ? v.theme : 'auto',
    scale: v.scale === 'small' || v.scale === 'large' ? v.scale : 'auto',
  };
}
