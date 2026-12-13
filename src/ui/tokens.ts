const light = { accent: '#0b6e4f', onAccent: '#fff', text: '#17211d', muted: '#5b6761', line: '#d8dfdb', field: '#7c8a83', tint: '#e6f0ec', bg: '#f6f8f7', card: '#fff', danger: '#a32d2d' };
export type Colors = typeof light;
const dark: Colors = { accent: '#4cc49a', onAccent: '#06231a', text: '#e8efeb', muted: '#9fada6', line: '#2f3a35', field: '#71817a', tint: '#1d3029', bg: '#101513', card: '#18201d', danger: '#ff8f8f' };

export const palette = { light, dark };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 48 };
export const radius = { sm: 8, md: 12 };
export const font = { sm: 14, md: 15, lg: 16, xl: 18 };
export const TOUCH = 44;
