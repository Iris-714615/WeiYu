export function validateImport(value:unknown){const v=value as any;return !!v&&v.format==='weiyu-local-v1'&&typeof v.createdAt==='string'&&!!v.data}
