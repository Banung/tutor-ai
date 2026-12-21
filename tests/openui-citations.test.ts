import assert from "node:assert/strict";
import test from "node:test";
import { selectCitedSources } from "../src/lib/tutor-ai/grounding";
import { splitOpenUiCitations } from "../src/lib/tutor-ai/openui-citations";

const answer = '```openui\nroot = Card("Judul", [tip])\ntip = Callout("tip", "A", "Nilai [1]; lihat [Sumber 2, 2, Sumber 3].")\n```';

test("OpenUI citations preserve source metadata without treating numeric data as citations", () => {
  assert.deepEqual(selectCitedSources(answer, ["one", "two", "three"]), ["two", "three"]);
  assert.deepEqual(splitOpenUiCitations("Nilai [1]; lihat [Sumber 2, 2].")[1]?.sources, [2]);
  assert.throws(() => selectCitedSources(answer, ["one"]), /Rujukan sumber tidak valid/);
  assert.deepEqual(selectCitedSources(answer.replace("openui", "text"), []), []);
});
