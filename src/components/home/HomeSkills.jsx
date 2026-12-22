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

// Two rows of the skills in very large type that slide past each other as the page scrolls. They move
// only while the visitor scrolls, so nothing needs a pause button. The same skills are listed as text
// right below, so these words are drawn by the stylesheet and are not content.
function KineticBand({ groups }) {
  const rows = [groups.slice(0, 2), groups.slice(2)].map((half) => half.flatMap((group) => group.skills));
  return (
    <div className="kinetic" aria-hidden="true">
      {rows.map((skills) => (
        <p key={skills[0]}>{skills.map((skill) => <span key={skill} data-word={skill} />)}</p>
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
