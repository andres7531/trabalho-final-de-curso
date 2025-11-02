// /c:/Users/User/Desktop/projeto/my-app/styte.ts
// Utilitários de estilo genéricos para satisfazer imports no index.
// Implementação intencionalmente minimal e sem dependências de runtime (sem CSS-in-JS real).

export type Theme = {
    colors: Record<string, string>;
    spacing: (n: number) => string;
    [key: string]: any;
};

export const defaultTheme: Theme = {
    colors: {
        primary: '#0b5fff',
        secondary: '#ff4081',
        background: '#ffffff',
        text: '#111827',
    },
    spacing: (n: number) => `${n * 4}px`,
};

/** Cria um tema mesclando com o tema padrão */
export function createTheme(overrides: Partial<Theme> = {}): Theme {
    return { ...defaultTheme, ...overrides };
}

/** simples função de hashing para gerar nomes estáveis de classe */
function hashString(s: string): string {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
    return (h >>> 0).toString(36);
}

/** Converte um objeto de estilo ou string em uma "classe" única (string) */
export function css(style: Record<string, any> | string | null | undefined): string {
    if (!style) return '';
    const repr = typeof style === 'string' ? style : JSON.stringify(style);
    return `s-${hashString(repr)}`;
}

/** Concatenador de classes (similar a clsx/classNames) */
export function classNames(...parts: Array<string | false | null | undefined | Record<string, boolean>>): string {
    const out: string[] = [];
    for (const p of parts) {
        if (!p) continue;
        if (typeof p === 'string') out.push(p);
        else if (typeof p === 'object') {
            for (const k of Object.keys(p)) if ((p as any)[k]) out.push(k);
        }
    }
    return out.join(' ');
}

/**
 * createStyles recebe um mapa de "estilos" (ou funções de tema) e retorna
 * uma função que, dado um tema, produz um mapa de classes (strings).
 *
 * Ex:
 * const use = createStyles({ root: t => ({ color: t.colors.primary }) })
 * const classes = use(theme)
 * classes.root -> "s-abc123"
 */
export function createStyles<T extends Record<string, any>>(styles: T) {
    return (theme: Theme = defaultTheme): { [K in keyof T]: string } => {
        const out: Partial<Record<keyof T, string>> = {};
        for (const k of Object.keys(styles) as Array<keyof T>) {
            const v = styles[k];
            const resolved = typeof v === 'function' ? v(theme) : v;
            out[k] = css(resolved);
        }
        return out as { [K in keyof T]: string };
    };
}

/** Hook-like helper (não usa React internamente) */
export function useStyles<T extends Record<string, any>>(styles: T, theme: Theme = defaultTheme) {
    const classes = createStyles(styles)(theme);
    return { classes, cx: classNames, theme };
}

/** Pequenos utilitários frequentemente importados do index */
export const utils = {
    css,
    classNames,
    createStyles,
    useStyles,
    createTheme,
    defaultTheme,
};

/** Exportações para cobrir imports comuns do index */
export { css as inlineCss, classNames as cx, createStyles as makeStyles, useStyles as makeUseStyles };

/** Export default útil */
export default {
    theme: defaultTheme,
    createTheme,
    css,
    classNames,
    createStyles,
    useStyles,
};