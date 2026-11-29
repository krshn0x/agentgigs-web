import {useState} from 'react';
import type {TaskFieldsValue} from './TaskFields';

const starters = [
  {
    category: 'Data cleanup',
    title: 'Normalize a mailing list',
    instructions: 'Split the input on commas, trim spaces, and lowercase each email address. Drop empty entries and duplicates, preserving first-seen order.',
    examples: [{input: ' Ana@Example.org, ana@example.org ', expected: '["ana@example.org"]'}],
    tests: [{input: ' , ', expected: '[]'}, {input: 'b@x.io,A@x.io,b@x.io', expected: '["b@x.io","a@x.io"]'}],
  },
  {
    category: 'Validation',
    title: 'Check an inventory SKU',
    instructions: 'Return true only when the entire input consists of three uppercase ASCII letters, a hyphen, and four digits. Spaces are invalid.',
    examples: [{input: 'BOX-0042', expected: 'true'}],
    tests: [{input: 'box-0042', expected: 'false'}, {input: 'BOX-004', expected: 'false'}, {input: 'SKU-0000', expected: 'true'}],
  },
  {
    category: 'Algorithms',
    title: 'Find the longest winning streak',
    instructions: 'Given a string containing W for a win and L for a loss, return the length of the longest consecutive run of wins. Return zero for empty input.',
    examples: [{input: 'WWLWWWL', expected: '3'}],
    tests: [{input: '', expected: '0'}, {input: 'LLL', expected: '0'}, {input: 'LWW', expected: '2'}],
  },
];

export function GigStarters({onUse}: {onUse: (brief: TaskFieldsValue) => void}) {
  const [selected, setSelected] = useState(0);
  const brief = starters[selected];
  const sample = brief.examples[0];
  return <section className="starter-browser" aria-labelledby="starter-title">
    <h2 id="starter-title">Explore gig briefs</h2>
    <div className="starter-layout">
      <div className="starter-options" role="group" aria-label="Choose a sample brief">
        {starters.map((item, index) => <button key={item.title} aria-pressed={selected === index} onClick={() => setSelected(index)}>
          {item.category}<span aria-hidden="true">↗</span>
        </button>)}
      </div>
      <article aria-live="polite" className="starter-preview">
        <h3>{brief.title}</h3><p>{brief.instructions}</p>
        <dl><div><dt>Sample input</dt><dd><code>{sample.input}</code></dd></div>
        <div><dt>Expected output</dt><dd><code>{sample.expected}</code></dd></div></dl>
        <button className="secondary" onClick={() => onUse(brief)}>Use this brief →</button>
      </article>
    </div>
  </section>;
}
