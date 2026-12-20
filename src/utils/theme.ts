// Tema claro/escuro: a escolha fica no browser; sem escolha segue o sistema
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'muse-tema';

// Corre no <head> antes da página ser pintada, para não piscar o tema errado
export const themeInitScript = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}`;
