import { useState } from "react";
import HomeSection from "./HomeSection";
import SkillGlobe from "./SkillGlobe";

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

// One panel: the globe turns to the group that is chosen in the list beside it. Every skill is written
// out in the list, chosen or not.
export default function HomeSkills({ copy }) {
  const [active, setActive] = useState("");
  return (
    <>
      <KineticBand groups={copy.skillGroups} />
      <HomeSection id="skills" title={copy.skillsTitle} note={copy.skillsNote} form="knot">
        <div className="folio-glass folio-skills">
          <div className="folio-skills-globe">
            <i className="skill-ring" data-lights="ring" aria-hidden="true" />
            <SkillGlobe groups={copy.skillGroups} activeGroup={active} onPick={setActive} />
            <p aria-hidden="true">{copy.skillsGlobeHint}</p>
          </div>
          <ul className="folio-skills-list">
            {copy.skillGroups.map(({ label, skills }, tone) => (
              <li
                key={label}
                className={`folio-skill folio-reveal${label === active ? " is-active" : ""}`}
                data-tone={tone}
                onPointerEnter={(event) => event.pointerType === "mouse" && setActive(label)}
              >
                <h3>
                  <button type="button" aria-pressed={label === active} onClick={() => setActive(label === active ? "" : label)}>{label}</button>
                </h3>
                <ul className="folio-chips">
                  {skills.map((skill, index) => <li key={skill} style={{ "--chip": index }}>{skill}</li>)}
                </ul>
                {copy.skillEvidence[label]?.length > 0 && <p>Used in {copy.skillEvidence[label].join(", ")}</p>}
              </li>
            ))}
          </ul>
        </div>
      </HomeSection>
    </>
  );
}
