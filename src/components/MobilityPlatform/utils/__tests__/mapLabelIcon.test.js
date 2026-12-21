import { escapeHtml } from '../mapLabelIcon';

describe('escapeHtml', () => {
  it('escapes the characters that are special in html', () => {
    expect(escapeHtml('<b a="1" b=\'2\'>&</b>')).toBe('&lt;b a=&quot;1&quot; b=&#39;2&#39;&gt;&amp;&lt;/b&gt;');
  });

  it('does not change plain text and converts other values to strings', () => {
    expect(escapeHtml('5 min')).toBe('5 min');
    expect(escapeHtml(10)).toBe('10');
  });
});
