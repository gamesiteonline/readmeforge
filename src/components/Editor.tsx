import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { LockKeyhole, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { Profile, Project } from '../lib/types';
import { clampProgress } from '../lib/format';

interface FieldProps {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}

function Field({ id, label, optional, hint, className = '', children }: FieldProps) {
  return (
    <div className={`field ${className}`.trim()}>
      <div className="field__label-row">
        <label htmlFor={id}>{label}</label>
        {optional ? <span className="field__optional">optional</span> : null}
      </div>
      {children}
      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}

let projectSequence = 0;
function newProjectId(): string {
  projectSequence += 1;
  return `project-${Date.now().toString(36)}-${projectSequence}`;
}

interface EditorProps {
  profile: Profile;
  onChange: (patch: Partial<Profile>) => void;
  onLoadExample: () => void;
}

export function Editor({ profile, onChange, onLoadExample }: EditorProps) {
  const [skillDraft, setSkillDraft] = useState('');
  const skillInputRef = useRef<HTMLInputElement>(null);

  const addSkills = (raw: string) => {
    const pieces = raw
      .split(/[,;\n]+/)
      .map((piece) => piece.replace(/\s+/g, ' ').trim().slice(0, 40))
      .filter(Boolean);
    setSkillDraft('');
    if (!pieces.length) return;

    const seen = new Set(profile.skills.map((skill) => skill.toLowerCase()));
    const next = [...profile.skills];
    for (const piece of pieces) {
      const key = piece.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      next.push(piece);
    }
    if (next.length !== profile.skills.length) {
      onChange({ skills: next });
    }
  };

  const removeSkill = (skill: string) => {
    onChange({ skills: profile.skills.filter((item) => item !== skill) });
    skillInputRef.current?.focus();
  };

  const handleSkillKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addSkills(skillDraft);
      return;
    }
    if (event.key === 'Backspace' && !skillDraft && profile.skills.length) {
      onChange({ skills: profile.skills.slice(0, -1) });
    }
  };

  const updateProject = (id: string, patch: Partial<Project>) => {
    onChange({
      projects: profile.projects.map((project) =>
        project.id === id ? { ...project, ...patch } : project,
      ),
    });
  };

  const addProject = () => {
    const id = newProjectId();
    onChange({
      projects: [
        ...profile.projects,
        { id, name: '', description: '', link: '', progress: undefined },
      ],
    });
    window.requestAnimationFrame(() => {
      document.getElementById(`project-name-${id}`)?.focus();
    });
  };

  const removeProject = (id: string) => {
    onChange({ projects: profile.projects.filter((project) => project.id !== id) });
  };

  const assetUser = profile.username.trim().replace(/^@/, '') || 'username';
  const defaultAssetBase = `https://raw.githubusercontent.com/${assetUser}/${assetUser}/main/assets/readme/`;

  return (
    <section id="studio-editor" className="editor panel" aria-labelledby="editor-title">
      <header className="editor__head">
        <div className="editor__title">
          <p className="panel__eyebrow">Editor</p>
          <h3 id="editor-title">Your story</h3>
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--small editor__example"
          onClick={onLoadExample}
          title="Restore Fahad's example data"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Load Fahad’s example
        </button>
      </header>

      <div className="editor__body">
        <section className="form-section" aria-labelledby="editor-identity">
          <h4 className="form-section__title" id="editor-identity">
            <span>01</span> Identity
          </h4>
          <div className="field-grid">
            <Field id="field-name" label="Display name">
              <input
                id="field-name"
                type="text"
                value={profile.name}
                onChange={(event) => onChange({ name: event.target.value })}
                placeholder="Fahad Mohamed"
                autoComplete="name"
              />
            </Field>
            <Field id="field-username" label="GitHub username">
              <input
                id="field-username"
                type="text"
                value={profile.username}
                onChange={(event) => onChange({ username: event.target.value })}
                placeholder="gamesiteonline"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
            </Field>
            <Field id="field-title" label="Big title line">
              <input
                id="field-title"
                type="text"
                value={profile.title}
                onChange={(event) => onChange({ title: event.target.value })}
                placeholder="FAHAD"
              />
            </Field>
            <Field id="field-role" label="Role / headline">
              <input
                id="field-role"
                type="text"
                value={profile.role}
                onChange={(event) => onChange({ role: event.target.value })}
                placeholder="AI Architect · Full-Stack Developer"
              />
            </Field>
          </div>
        </section>

        <section className="form-section" aria-labelledby="editor-story">
          <h4 className="form-section__title" id="editor-story">
            <span>02</span> Story &amp; links
          </h4>
          <Field id="field-bio" label="Short bio" hint="One or two clear lines work best.">
            <textarea
              id="field-bio"
              rows={3}
              value={profile.bio}
              onChange={(event) => onChange({ bio: event.target.value })}
              placeholder="I turn ideas into scalable, production-ready digital products."
            />
          </Field>
          <div className="field-grid">
            <Field id="field-email" label="Email" optional>
              <input
                id="field-email"
                type="email"
                value={profile.email}
                onChange={(event) => onChange({ email: event.target.value })}
                placeholder="you@example.com"
                autoComplete="email"
                spellCheck={false}
              />
            </Field>
            <Field id="field-website" label="Portfolio or website" optional>
              <input
                id="field-website"
                type="url"
                value={profile.website}
                onChange={(event) => onChange({ website: event.target.value })}
                placeholder="https://yoursite.com"
                inputMode="url"
                spellCheck={false}
              />
            </Field>
            <Field id="field-github" label="GitHub URL" optional className="field--full">
              <input
                id="field-github"
                type="url"
                value={profile.githubUrl}
                onChange={(event) => onChange({ githubUrl: event.target.value })}
                placeholder="https://github.com/username"
                inputMode="url"
                spellCheck={false}
              />
            </Field>
            <Field id="field-x" label="X URL" optional>
              <input
                id="field-x"
                type="text"
                value={profile.xUrl}
                onChange={(event) => onChange({ xUrl: event.target.value })}
                placeholder="https://x.com/handle or @handle"
                autoCapitalize="none"
                spellCheck={false}
              />
            </Field>
            <Field id="field-linkedin" label="LinkedIn URL" optional>
              <input
                id="field-linkedin"
                type="url"
                value={profile.linkedinUrl}
                onChange={(event) => onChange({ linkedinUrl: event.target.value })}
                placeholder="https://linkedin.com/in/you"
                inputMode="url"
                spellCheck={false}
              />
            </Field>
          </div>
        </section>

        <section className="form-section" aria-labelledby="editor-skills">
          <h4 className="form-section__title" id="editor-skills">
            <span>03</span> Skills
          </h4>
          <div className="field">
            <div className="field__label-row">
              <label htmlFor="field-skill">Add a skill</label>
              <span className="field__optional">{profile.skills.length} added</span>
            </div>
            <div className="skill-add">
              <input
                id="field-skill"
                ref={skillInputRef}
                type="text"
                value={skillDraft}
                onChange={(event) => {
                  const value = event.target.value;
                  if (/[,;\n]/.test(value)) addSkills(value);
                  else setSkillDraft(value);
                }}
                onKeyDown={handleSkillKeyDown}
                placeholder="Type a skill, press Enter"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="btn btn--ghost btn--small skill-add__btn"
                onClick={() => addSkills(skillDraft)}
                disabled={!skillDraft.trim()}
              >
                <Plus size={14} aria-hidden="true" />
                Add
              </button>
            </div>
            <p className="field__hint">Press Enter or comma to add. Use × on a chip to remove it.</p>
          </div>
          {profile.skills.length ? (
            <ul className="skill-chips" aria-label="Selected skills">
              {profile.skills.map((skill) => (
                <li className="skill-chip" key={skill}>
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-note">No skills yet. Add a few to fill the stack section.</p>
          )}
        </section>

        <section className="form-section" aria-labelledby="editor-projects">
          <h4 className="form-section__title" id="editor-projects">
            <span>04</span> Current projects
          </h4>
          <p className="form-section__lead">
            Give each project a name and one clear line. Progress is optional.
          </p>

          {profile.projects.length ? (
            <div className="projects">
              {profile.projects.map((project, index) => {
                const number = String(index + 1).padStart(2, '0');
                const nameId = `project-name-${project.id}`;
                const descriptionId = `project-description-${project.id}`;
                const linkId = `project-link-${project.id}`;
                const progressId = `project-progress-${project.id}`;
                return (
                  <fieldset className="project-card" key={project.id}>
                    <legend className="sr-only">Project {number}</legend>
                    <div className="project-card__head">
                      <span>Project {number}</span>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => removeProject(project.id)}
                        aria-label={`Remove project ${number}${project.name ? `: ${project.name}` : ''}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                    <Field id={nameId} label="Name">
                      <input
                        id={nameId}
                        type="text"
                        value={project.name}
                        onChange={(event) => updateProject(project.id, { name: event.target.value })}
                        placeholder="My current project"
                      />
                    </Field>
                    <Field id={descriptionId} label="One-line description">
                      <input
                        id={descriptionId}
                        type="text"
                        value={project.description}
                        onChange={(event) =>
                          updateProject(project.id, { description: event.target.value })
                        }
                        placeholder="What it is, in one line"
                      />
                    </Field>
                    <div className="project-card__row">
                      <Field id={linkId} label="Link" optional>
                        <input
                          id={linkId}
                          type="url"
                          value={project.link}
                          onChange={(event) =>
                            updateProject(project.id, { link: event.target.value })
                          }
                          placeholder="https://…"
                          inputMode="url"
                          spellCheck={false}
                        />
                      </Field>
                      <Field id={progressId} label="Progress %" optional>
                        <div className="progress-input">
                          <input
                            id={progressId}
                            type="number"
                            min={0}
                            max={100}
                            step={1}
                            inputMode="numeric"
                            value={project.progress ?? ''}
                            onChange={(event) =>
                              updateProject(project.id, {
                                progress:
                                  event.target.value === ''
                                    ? undefined
                                    : clampProgress(event.target.value),
                              })
                            }
                            placeholder="—"
                          />
                          <span aria-hidden="true">%</span>
                        </div>
                        <div className="mini-progress" aria-hidden="true">
                          <span style={{ width: `${project.progress ?? 0}%` }} />
                        </div>
                      </Field>
                    </div>
                  </fieldset>
                );
              })}
            </div>
          ) : (
            <p className="empty-note">No projects yet. Add one to fill the work section.</p>
          )}
          <button type="button" className="add-project" onClick={addProject}>
            <Plus size={15} aria-hidden="true" />
            Add project
          </button>
        </section>

        <section className="form-section" aria-labelledby="editor-direction">
          <h4 className="form-section__title" id="editor-direction">
            <span>05</span> Direction
          </h4>
          <Field id="field-now" label="Now" hint="What are you building or focused on today?">
            <input
              id="field-now"
              type="text"
              value={profile.now}
              onChange={(event) => onChange({ now: event.target.value })}
              placeholder="Building…"
            />
          </Field>
          <Field id="field-next" label="Next" hint="What are you learning or moving toward?">
            <input
              id="field-next"
              type="text"
              value={profile.next}
              onChange={(event) => onChange({ next: event.target.value })}
              placeholder="Exploring…"
            />
          </Field>
          <Field id="field-open" label="Open to" hint="What kind of work or collaboration is welcome?">
            <input
              id="field-open"
              type="text"
              value={profile.openTo}
              onChange={(event) => onChange({ openTo: event.target.value })}
              placeholder="Open to…"
            />
          </Field>
          <Field id="field-closing" label="Closing line">
            <input
              id="field-closing"
              type="text"
              value={profile.closing}
              onChange={(event) => onChange({ closing: event.target.value })}
              placeholder="Keep building. Keep learning. Keep shipping."
            />
          </Field>
        </section>

        <section className="form-section" aria-labelledby="editor-gamesite">
          <h4 className="form-section__title" id="editor-gamesite">
            <span>06</span> Game Site Online
          </h4>
          <div className="switch-row">
            <div className="switch-row__copy">
              <strong id="game-site-label">Show Game Site Online section</strong>
              <span>Adds a feature block with a link to your site.</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.gameSiteEnabled}
              aria-labelledby="game-site-label"
              className={`switch${profile.gameSiteEnabled ? ' is-on' : ''}`}
              onClick={() => onChange({ gameSiteEnabled: !profile.gameSiteEnabled })}
            >
              <span className="switch__thumb" aria-hidden="true" />
            </button>
          </div>
          {profile.gameSiteEnabled ? (
            <div className="gamesite-fields">
              <Field id="field-gamesite-url" label="Game site URL">
                <input
                  id="field-gamesite-url"
                  type="url"
                  value={profile.gameSiteUrl}
                  onChange={(event) => onChange({ gameSiteUrl: event.target.value })}
                  placeholder="https://your-game-site.com"
                  inputMode="url"
                  spellCheck={false}
                />
              </Field>
              <Field id="field-gamesite-tagline" label="Section note" optional>
                <input
                  id="field-gamesite-tagline"
                  type="text"
                  value={profile.gameSiteTagline}
                  onChange={(event) => onChange({ gameSiteTagline: event.target.value })}
                  placeholder="Games · Technology · Reviews · Updates"
                />
              </Field>
            </div>
          ) : (
            <p className="empty-note">The section is hidden. Turn the switch on to add it back.</p>
          )}
        </section>

        <section className="form-section" aria-labelledby="editor-assets">
          <h4 className="form-section__title" id="editor-assets">
            <span>07</span> README assets
          </h4>
          <Field
            id="field-asset-base"
            label="SVG base URL"
            optional
            hint="All themes use a downloadable SVG cover; layout themes also have section cards. Commit the downloaded SVG kit to assets/readme/ in your profile repo, or enter another base URL here. Leave empty to use the default raw GitHub path."
          >
            <input
              id="field-asset-base"
              type="url"
              value={profile.assetBasePath ?? ''}
              onChange={(event) => onChange({ assetBasePath: event.target.value })}
              placeholder={defaultAssetBase}
              inputMode="url"
              spellCheck={false}
            />
          </Field>
        </section>
      </div>

      <footer className="editor__foot">
        <span>
          <LockKeyhole size={13} aria-hidden="true" />
          Nothing is uploaded
        </span>
        <span>
          {profile.skills.length} skills · {profile.projects.length} projects
        </span>
      </footer>
    </section>
  );
}
