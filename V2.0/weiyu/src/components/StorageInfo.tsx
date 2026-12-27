'use client';
import {useEffect,useState} from 'react';
export function StorageInfo(){const [text,set]=useState('本机存储状态检查中…');useEffect(()=>{try{const used=Object.keys(localStorage).reduce((n,k)=>n+k.length+(localStorage.getItem(k)||'').length,0);set('本机记录约 '+Math.ceil(used/1024)+' KB')}catch{set('暂时无法读取本机存储')}},[]);return <p role='status' className='text-xs text-stone-600'>{text}</p>}
