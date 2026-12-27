export function search(items:string[],query:string){const q=query.normalize('NFKC').trim().toLowerCase();return q?items.filter(x=>x.toLowerCase().includes(q)):items}
export function excerpt(text:string,query:string){const i=text.toLowerCase().indexOf(query.toLowerCase());return i<0?text.slice(0,48):text.slice(Math.max(0,i-12),i+36)}
