export const checks=['TypeScript','核心测试','生产构建','浏览器回归','运行环境自检','安全响应头'] as const;
export function checkCount(){return checks.length}
