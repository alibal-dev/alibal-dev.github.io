import { codeLayers } from '../content/portfolio.tr';
import { highlight, typeTokens } from './highlight';

describe('kod yazma efekti', () => {
  it.each(codeLayers.map((l) => [l.label, l.code]))('%s kodunu değiştirmeden parçalar', (_, code) => {
    expect(highlight(code).map((t) => t.text).join('')).toBe(code);
  });

  it('yalnızca istenen kadar karakteri gösterir ve tek imleç koyar', () => {
    const code = codeLayers[0].code;
    for (const count of [1, 17, 80, code.length]) {
      const typed = typeTokens(highlight(code), count);
      expect(typed.map((t) => t.text).join('')).toBe(code.slice(0, count));
      expect(typed.map((t) => t.text + t.hidden).join('')).toBe(code);
      expect(typed.filter((t) => t.caret).length).toBe(1);
    }
  });
});
