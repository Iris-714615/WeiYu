export function focusTarget(id:string){if(typeof document==='undefined')return false;const el=document.getElementById(id) as HTMLElement|null;if(!el)return false;el.focus();return true}
