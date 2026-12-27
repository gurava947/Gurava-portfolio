import { useDeferredValue, useId, useMemo, useState } from "react";
import { matchJob } from "../utils/jobMatch";

const RESULTS = [
  ["have", "In this resume"],
  ["learning", "Learning now"],
  ["missing", "Not in this resume"],
];

function Result({ match }) {
  if (!match.asked) return <p>No skill found in this text. Paste the part that lists what the job needs.</p>;
  return (
    <>
      <p className="job-match-sum">
        <strong>{match.have.length} of {match.asked}</strong> skills in the job post are in this resume.
      </p>
      <span className="job-match-bar" aria-hidden="true"><i style={{ transform: `scaleX(${match.have.length / match.asked})` }} /></span>
      {RESULTS.filter(([key]) => match[key].length).map(([key, label]) => (
        <div key={key} className="job-match-group" data-result={key}>
          <h3>{label}</h3>
          <ul className="ui-chips" aria-label={label}>{match[key].map((skill) => <li className="ui-chip" key={skill}>{skill}</li>)}</ul>
        </div>
      ))}
    </>
  );
}

// Paste a job post and see which of its skills are in the resume. It all happens in the browser. The PDF
// made from it has the same words in another order.
export default function JobMatch({ onDownload, busy }) {
  const [text, setText] = useState("");
  const settled = useDeferredValue(text);
  const match = useMemo(() => (settled.trim() ? matchJob(settled) : null), [settled]);
  const id = useId();
  return (
    <div className="job-match">
      <div className="job-match-ask">
        <label htmlFor={id}>Job description</label>
        <textarea id={id} rows={8} value={text} placeholder="Paste the job post here" onChange={(event) => setText(event.target.value)} />
        <p>The text stays in your browser. Only the names of skills are compared.</p>
      </div>
      <div className="job-match-result" role="status">
        {match ? <Result match={match} /> : <p>Paste a job post to see which of its skills are in this resume.</p>}
        {match?.have.length > 0 && (
          <div className="job-match-pdf">
            <button type="button" className="ui-button is-primary" disabled={busy} onClick={() => onDownload([...match.have, ...match.learning, ...match.missing])}>PDF for this job</button>
            <p>It puts the matching skills and projects first. Nothing is added.</p>
          </div>
        )}
      </div>
    </div>
  );
}
