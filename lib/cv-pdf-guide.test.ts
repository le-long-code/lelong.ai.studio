import test from 'node:test';
import assert from 'node:assert/strict';
import { getCvPdfGuide } from './cv-pdf-guide';

test('HTML CV to PDF guide stays aligned across EN and FR locales', () => {
  const en = getCvPdfGuide('en');
  const fr = getCvPdfGuide('fr');

  assert.equal(en.highlights.length, fr.highlights.length);
  assert.equal(en.sections.whyHtml.points.length, fr.sections.whyHtml.points.length);
  assert.equal(en.sections.printCss.rules.length, fr.sections.printCss.rules.length);
  assert.equal(en.sections.atsChecklist.steps.length, fr.sections.atsChecklist.steps.length);
  assert.equal(
    en.sections.troubleshooting.items.length,
    fr.sections.troubleshooting.items.length
  );
  assert.equal(en.sidebar.specs.length, fr.sidebar.specs.length);

  assert.ok(en.sections.printCss.cssCode.includes('@media print'));
  assert.ok(en.sections.printTrigger.tsCode.includes('window.print()'));
  assert.ok(fr.sections.printCss.cssCode.includes('@media print'));
  assert.ok(fr.sections.printTrigger.tsCode.includes('window.print()'));
});
