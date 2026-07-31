export const formatDate = (dateStr: string | undefined | null): string => {
  if (!dateStr) return '---';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '---';
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '---';
  }
};

export const formatDateTime = (dateStr: string | undefined | null): string => {
  if (!dateStr) return '---';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '---';
    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return '---';
  }
};

export const formatDateShort = (dateStr: string | undefined | null): string => {
  if (!dateStr) return '---';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '---';
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '---';
  }
};

export const formatNumber = (num: number | undefined | null): string => {
  if (num === undefined || num === null) return '---';
  return num.toLocaleString('vi-VN');
};

export const formatPlate = (plate: string | undefined | null): string => {
  if (!plate) return '---';
  return plate;
};

export const formatSpeed = (speed: number | undefined | null): string => {
  if (speed === undefined || speed === null) return '---';
  return `${speed} km/h`;
};

export const formatDistance = (meters: number | undefined | null): string => {
  if (meters === undefined || meters === null) return '---';
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(2)} km`;
};

export const formatDuration = (seconds: number | undefined | null): string => {
  if (seconds === undefined || seconds === null) return '---';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h${m}m${s}s`;
};