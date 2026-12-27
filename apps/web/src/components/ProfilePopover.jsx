import "../styles/profile-card.css";
import { useContext, useEffect, useRef, useState } from "react";
import Icon from "@portfolio/ui/Icon";
import photo from "../assets/profile/guravaiah-kukka.webp?no-inline";
import { PORTFOLIO } from "../data/portfolio";
import { ExperienceContext } from "../hooks/useAnimation";
import { externalProfileUrl, PROFILE_STORAGE_KEY, profileLinkLabel, readSavedProfile } from "../utils/profile";

const initials = (name) => (name || "").trim().split(/\s+/).filter(Boolean).map((word) => word[0].toUpperCase()).slice(0, 2).join("");

function Field({ ref, id, label, name, type = "text", value, readOnly, error, onChange }) {
  return (
    <div className="profile-field">
      <label htmlFor={id}>{label}</label>
      <input
        ref={ref}
        className="ui-field"
        id={id}
        name={name}
        type={type}
        value={value}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        autoComplete="off"
      />
      {error && <p className="ui-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export default function ProfilePopover({
  onClose,
  copy,
  counts,
  defaultProfile,
}) {
  const { portrait } = useContext(ExperienceContext);
  const [profile, setProfile] = useState(() => readSavedProfile(defaultProfile));
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState("");
  const firstInputRef = useRef(null);
  const editButtonRef = useRef(null);

  useEffect(() => {
    if (editing) firstInputRef.current?.focus();
    else if (feedback === copy.saved) editButtonRef.current?.focus();
  }, [editing, feedback, copy.saved]);

  const updateField = (field, value) => {
    if (field === "email") return;
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    setFeedback("");
  };
  const startEditing = () => {
    setDraft({ ...profile, links: profile.links.map((link) => ({ ...link })) });
    setErrors({});
    setFeedback("");
    setEditing(true);
  };
  const cancelEditing = () => {
    setDraft({ ...profile, links: profile.links.map((link) => ({ ...link })) });
    setErrors({});
    setFeedback("");
    setEditing(false);
  };
  const addLink = () => setDraft((current) => ({ ...current, links: [...current.links, { label: "", url: "" }] }));
  const updateLink = (index, field, value) => setDraft((current) => ({
    ...current,
    links: current.links.map((link, linkIndex) => linkIndex === index ? { ...link, [field]: value } : link),
  }));
  const removeLink = (index) => setDraft((current) => ({
    ...current,
    links: current.links.filter((_, linkIndex) => linkIndex !== index),
  }));
  const saveProfile = (event) => {
    event.preventDefault();
    const nextErrors = {};
    const email = defaultProfile.email || draft.email.trim();
    if (email && !/^\[.*\]$/.test(email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = copy.invalidEmail;
    ["linkedin", "github"].forEach((field) => {
      const value = draft[field].trim();
      if (value && !/^\[.*\]$/.test(value) && !externalProfileUrl(value)) nextErrors[field] = copy.invalidUrl;
    });
    draft.links.forEach((link, index) => {
      const label = link.label.trim();
      const url = link.url.trim();
      if (Boolean(label) !== Boolean(url)) nextErrors[`link-${index}`] = copy.linkPairRequired;
      else if (url && !externalProfileUrl(url)) nextErrors[`link-${index}`] = copy.invalidUrl;
    });
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setFeedback(copy.correctFields);
      return;
    }
    const savedProfile = {
      ...draft,
      name: draft.name.trim(),
      age: draft.age.trim(),
      mobile: draft.mobile.trim(),
      email,
      linkedin: draft.linkedin.trim(),
      github: draft.github.trim(),
      links: draft.links.map(({ label, url }) => ({ label: label.trim(), url: url.trim() })).filter((link) => link.label && link.url),
    };
    try {
      window.sessionStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(savedProfile));
    } catch (error) {
      console.error("Unable to save profile in this browser session.", error);
      setFeedback(copy.saveFailed);
      return;
    }
    setProfile(savedProfile);
    setDraft(savedProfile);
    setErrors({});
    setFeedback(copy.saved);
    setEditing(false);
  };

  const profileFields = [
    { field: "name", type: "text", ref: firstInputRef },
    { field: "age", type: "text" },
    { field: "mobile", type: "tel" },
    { field: "email", type: "email", readOnly: true },
    { field: "linkedin", type: "text" },
    { field: "github", type: "text" },
  ];
  const profileRows = [
    { field: "age", value: profile.age, href: "" },
    { field: "mobile", value: profile.mobile, href: profile.mobile ? `tel:${profile.mobile.replace(/[^\d+]/g, "")}` : "" },
    { field: "email", value: profile.email, href: profile.email.includes("@") ? `mailto:${profile.email}` : "" },
    { field: "linkedin", value: profile.linkedin, href: externalProfileUrl(profile.linkedin) },
    { field: "github", value: profile.github, href: externalProfileUrl(profile.github) },
  ];

  return (
    <section className="profile-popover" id="guravva-profile" role="dialog" aria-labelledby="guravva-profile-title" aria-describedby="profile-status">
      <button className="ui-round is-small profile-close" type="button" aria-label={copy.close} onClick={onClose}><Icon name="close" size={18} /></button>
      {!editing && <span className="profile-picture" aria-hidden="true">{portrait === "off" ? initials(profile.name) : <img src={photo} alt="" width="720" height="720" />}</span>}
      <div className="profile-heading">
        <h2 id="guravva-profile-title">{editing ? copy.editTitle : profile.name}</h2>
        <p>{editing ? "Your changes show only in this browser, until you close the tab." : PORTFOLIO.hero.role}</p>
      </div>

      {!editing ? (
        <>
          <ul className="profile-numbers">
            <li><strong>{counts.projects}</strong> builds</li>
            <li><strong>{counts.certificates}</strong> certificates</li>
          </ul>
          <dl className="profile-details">
            {profileRows.filter(({ value }) => value && !/^\[.*\]$/.test(value)).map(({ field, value, href }) => (
              <div key={field}>
                <dt>{copy.labels[field]}</dt>
                <dd>{href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>{href.startsWith("http") ? profileLinkLabel(value) : value}</a> : value}</dd>
              </div>
            ))}
            {profile.links.map(({ label, url }, index) => {
              const href = externalProfileUrl(url);
              return (
                <div key={`${label}-${index}`}>
                  <dt>{label}</dt>
                  {/* An address that is not a web address leads nowhere, so it is shown as text. */}
                  <dd>{href ? <a href={href} target="_blank" rel="noreferrer">{profileLinkLabel(url)}</a> : url}</dd>
                </div>
              );
            })}
          </dl>
          <button ref={editButtonRef} className="ui-button" type="button" onClick={startEditing}><Icon name="edit" /> {copy.edit}</button>
        </>
      ) : (
        <form className="profile-form" onSubmit={saveProfile} noValidate>
          {profileFields.map(({ field, type, ref }) => (
            <Field
              key={field}
              ref={ref}
              id={`profile-${field}`}
              label={copy.formLabels[field]}
              name={field}
              type={type}
              value={draft[field]}
              readOnly={field === "email"}
              error={errors[field]}
              onChange={(value) => updateField(field, value)}
            />
          ))}
          <fieldset className="ui-row profile-links">
            <legend>{copy.customLinks}</legend>
            {draft.links.map((link, index) => (
              <div className="profile-link-row" key={index}>
                <Field id={`custom-link-label-${index}`} label={copy.linkLabel} value={link.label} onChange={(value) => updateLink(index, "label", value)} />
                <Field id={`custom-link-url-${index}`} label={copy.linkUrl} value={link.url} error={errors[`link-${index}`]} onChange={(value) => updateLink(index, "url", value)} />
                <button className="ui-round" type="button" aria-label={copy.removeLink.replace("{number}", String(index + 1))} onClick={() => removeLink(index)}><Icon name="minus" /></button>
              </div>
            ))}
            {draft.links.length === 0 && <p className="ui-note">{copy.emptyLinks}</p>}
            <button className="ui-button is-small" type="button" onClick={addLink}><Icon name="plus" size={18} /> {copy.addLink}</button>
          </fieldset>
          <div className="profile-form-actions">
            <button className="ui-button is-primary" type="submit">{copy.save}</button>
            <button className="ui-button" type="button" onClick={cancelEditing}>{copy.cancel}</button>
          </div>
        </form>
      )}
      <p className="profile-status" id="profile-status" aria-live="polite">{feedback}</p>
    </section>
  );
}
