import { Copy, Palette, PenLine, ShieldCheck } from 'lucide-react';
import { SectionHeading } from './SectionHeading';

const STEPS = [
  {
    number: '01',
    icon: PenLine,
    title: 'Write the story',
    text: 'Add your role, bio, skills and current projects. Fahad’s details are loaded as an example, ready to make your own.',
  },
  {
    number: '02',
    icon: Palette,
    title: 'Pick a world',
    text: 'Six themes change the layout, type and rhythm, not just the colors. Every scene is built to feel finished.',
  },
  {
    number: '03',
    icon: Copy,
    title: 'Copy and publish',
    text: 'Copy or download README.md, then paste it into the README of a repository named after your GitHub username.',
  },
];

const SAFE_POINTS = [
  'Only GitHub Markdown, tables, links and images.',
  'No CSS, no scripts and no class attributes.',
  'Alt text on every image, with lazy loading on HTML images.',
  'Links limited to http(s) and mailto.',
];

export function HowItWorks() {
  return (
    <section id="how" className="section how" aria-labelledby="how-title">
      <div className="container">
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title={
            <>
              Three steps. <em>Zero code.</em>
            </>
          }
          lead="ReadmeForge writes GitHub-safe Markdown for you, so the page that lands on your profile is the page you designed."
        />

        <ol className="steps">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li className="step" key={step.number}>
                <div className="step__top">
                  <span className="step__num">{step.number}</span>
                  <span className="step__icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            );
          })}
        </ol>

        <div className="safe-card">
          <div className="safe-card__intro">
            <span className="safe-card__icon" aria-hidden="true">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h3>Safe by construction</h3>
              <p>
                GitHub strips styles and scripts. ReadmeForge never depends on them. The output is
                clean Markdown and simple HTML that renders on github.com.
              </p>
            </div>
          </div>
          <ul className="safe-card__list">
            {SAFE_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
