import HomeSection from "./HomeSection";
import { usePointerVars } from "./usePointerVars";

function SkillCard({ group, usedIn }) {
  const pointer = usePointerVars();
  return (
    <article className="folio-glass folio-skill folio-spot folio-reveal" {...pointer}>
      <h3>{group.label}</h3>
      <ul>
        {group.skills.map((skill, index) => <li key={skill} style={{ "--chip": index }}>{skill}</li>)}
      </ul>
      {usedIn?.length > 0 && <p>Used in {usedIn.join(", ")}</p>}
    </article>
  );
}

export default function HomeSkills({ copy }) {
  return (
    <HomeSection id="skills" title={copy.skillsTitle} note={copy.skillsNote}>
      <div className="folio-skills">
        {copy.skillGroups.map((group) => (
          <SkillCard key={group.label} group={group} usedIn={copy.skillEvidence[group.label]} />
        ))}
      </div>
    </HomeSection>
  );
}
