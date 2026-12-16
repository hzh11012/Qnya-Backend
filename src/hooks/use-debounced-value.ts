import { useEffect, useState } from 'react';

/** 防抖值：value 停止变化 delay 毫秒后才更新（用于池子预览等实时查询） */
export const useDebouncedValue = <T>(value: T, delay = 300): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};
