export type TokenKind = 'plain' | 'keyword' | 'call' | 'text';
export interface Token {
  text: string;
  kind: TokenKind;
}

const KEYWORDS =
  /^(?:private|public|class|void|async|await|return|new|this|var|readonly|if|int|function|throw|export|const|INSERT|INTO|VALUES|UPDATE|SET|SELECT|FROM|AS|WHERE|ORDER|BY|DESC|OFFSET|FETCH|NEXT|ROWS|ONLY)$/;

/** Örnek kodlar için küçük renklendirici. Parçalar birleşince metin değişmeden geri gelir. */
export function highlight(code: string): Token[] {
  const parts = code.match(/'[^']*'|"[^"]*"|@?\w+|\s+|[^\w\s]/g) ?? [];
  return parts.map((text, i) => {
    if (/^['"@]/.test(text) && text.length > 1) return { text, kind: 'text' };
    if (KEYWORDS.test(text)) return { text, kind: 'keyword' };
    if (/^[A-Za-z]\w*$/.test(text) && parts[i + 1] === '(') return { text, kind: 'call' };
    return { text, kind: 'plain' };
  });
}

export interface TypedToken extends Token {
  hidden: string;
  caret: boolean;
}

/** İlk `count` karakteri görünür, kalanını yer tutucu olarak ayırır. */
export function typeTokens(tokens: Token[], count: number): TypedToken[] {
  let start = 0;
  return tokens.map((token) => {
    const shown = Math.max(0, Math.min(token.text.length, count - start));
    const caret = count > start && count <= start + token.text.length;
    start += token.text.length;
    return { kind: token.kind, text: token.text.slice(0, shown), hidden: token.text.slice(shown), caret };
  });
}
