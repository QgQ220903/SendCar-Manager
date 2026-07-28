export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '---';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const formatNumber = (num: number): string => {
  if (num === undefined || num === null) return '---';
  return num.toLocaleString('vi-VN');
};

export const formatPlate = (plate: string): string => {
  if (!plate) return '---';
  return plate;
};