'use client';
export default function GlobalError({reset}:{reset:()=>void}){return <html lang='zh-CN'><body><main role='alert' className='min-h-dvh flex items-center justify-center p-6'><section className='rounded-2xl bg-white p-6'><h1>页面暂时没有打开</h1><p>练习记录仍保存在本机。</p><button onClick={reset}>重新打开</button></section></main></body></html>}
