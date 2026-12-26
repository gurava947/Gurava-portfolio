import { useState } from "react";
import HomeSection from "./HomeSection";
import SkillGlobe from "./SkillGlobe";
import { usePointerVars } from "./usePointerVars";

function SkillCard({ group, tone, usedIn, active, onActivate }) {
  const pointer = usePointerVars();
  return (
    <article
      className={`folio-glass folio-skill folio-spot folio-reveal${active ? " is-active" : ""}`}
      data-tone={tone}
      onPointerEnter={onActivate}
      {...pointer}
    >
      <h3>{group.label}</h3>
      <ul className="folio-chips">
        {group.skills.map((skill, index) => <li key={skill} style={{ "--chip": index }}>{skill}</li>)}
      </ul>
      {usedIn?.length > 0 && <p>Used in {usedIn.join(", ")}</p>}
    </article>
  );
}

// One row of large type for each group of skills. Neighbouring rows slide in opposite directions. They move
// only while the visitor scrolls, so nothing needs a pause button. The same skills are listed as text
// right below, so these words are drawn by the stylesheet and are not content.
function KineticBand({ groups }) {
  return (
    <div className="kinetic" aria-hidden="true">
      {groups.map(({ label, skills }) => (
        // Twice, so a short row still reaches both edges of a wide screen.
        <p key={label}>{[...skills, ...skills].map((skill, index) => <span key={`${skill}-${index}`} data-word={skill} />)}</p>
      ))}
    </div>
  );
}

export default function HomeSkills({ copy }) {
  const [active, setActive] = useState("");
  return (
    <>
      <KineticBand groups={copy.skillGroups} />
      <HomeSection id="skills" title={copy.skillsTitle} note={copy.skillsNote} form="knot">
        <div className="folio-skills">
          <div className="folio-skills-globe">
            <i className="skill-ring" data-lights="ring" aria-hidden="true" />
            <SkillGlobe groups={copy.skillGroups} activeGroup={active} onPick={setActive} />
            <p aria-hidden="true">{copy.skillsGlobeHint}</p>
          </div>
          <div className="folio-skills-cards">
            {copy.skillGroups.map((group, tone) => (
              <SkillCard
                key={group.label}
                group={group}
                tone={tone}
                usedIn={copy.skillEvidence[group.label]}
                active={group.label === active}
                onActivate={() => setActive(group.label)}
              />
            ))}
          </div>
        </div>
      </HomeSection>
    </>
  );
}
