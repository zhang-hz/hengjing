export function formatDate(timestamp: number, includeTime = false): string {
  const date = new Date(timestamp);
  const formatter = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...(includeTime
      ? { hour: '2-digit', minute: '2-digit', hour12: false }
      : {}),
  });
  return formatter.format(date).replace(/\//g, '.');
}

export function formatDuration(seconds: number): string {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const rest = safeSeconds % 60;
  if (minutes === 0) return `${rest} 秒`;
  return `${minutes} 分 ${rest.toString().padStart(2, '0')} 秒`;
}
