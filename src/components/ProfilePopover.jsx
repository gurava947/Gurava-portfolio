import "../styles/profile-card.css";
import { useEffect, useRef, useState } from "react";
import { externalProfileUrl, PROFILE_STORAGE_KEY, readSavedProfile } from "../utils/profile";
import ProfileIcon from "./ProfileIcon";

export default function ProfilePopover({
  onClose,
  copy,
  defaultProfile,
}) {
  const [profile, setProfile] = useState(() => readSavedProfile(defaultProfile));
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState("");
  const firstInputRef = useRef(null);
  const editButtonRef = useRef(null);
  const profileInitial = (profile.name || copy.eyebrow || "G").trim().charAt(0).toUpperCase();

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
      <div className="profile-popover-top">
        <div className="profile-popover-heading">
          <div className="profile-identity">
            <span className="profile-avatar" aria-hidden="true">{profileInitial}</span>
            <div className="profile-identity-copy">
              <p className="profile-popover-eyebrow">{copy.eyebrow}</p>
              <h2 id="guravva-profile-title">{editing ? copy.editTitle : profile.name}</h2>
            </div>
          </div>
          <div className="profile-view-actions">
            {!editing && (
              <button ref={editButtonRef} className="profile-edit-button" type="button" onClick={startEditing}>
                <ProfileIcon name="edit" /> {copy.edit}
              </button>
            )}
            <button className="profile-popover-close" type="button" aria-label={copy.close} onClick={onClose}>×</button>
          </div>
        </div>

      </div>

      <div className="profile-panel">
        {!editing ? (
          <>
            <dl className="profile-details">
              {profileRows.map(({ field, value, href }) => (
                <div key={field}>
                  <dt>{copy.labels[field]}</dt>
                  <dd>{href ? <a href={href} aria-label={copy.labels[field]} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>{value || copy.placeholders[field]}</a> : value || copy.placeholders[field]}</dd>
                </div>
              ))}
              {profile.links.map(({ label, url }, index) => {
                const href = externalProfileUrl(url);
                return (
                  <div key={`${label}-${index}`}>
                    <dt>{label}</dt>
                    {/* A saved link that is not http(s) has no destination. Rendering href="" points
                        the anchor back at the current page, so the row reads as a working link and
                        reloads the app when clicked — show it as text instead. */}
                    <dd>
                      {href ? (
                        <a href={href} aria-label={label} title={url} target="_blank" rel="noreferrer">{label}</a>
                      ) : (
                        <span className="profile-link-plain" title={url}>{label}</span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
            {profile.links.length === 0 && <p className="profile-empty-links">{copy.noLinks}</p>}
          </>
        ) : (
          <form className="profile-form" onSubmit={saveProfile} noValidate>
            <div className="profile-form-grid">
              {profileFields.map(({ field, type, ref }) => {
                const id = `profile-${field}`;
                return (
                  <div className="profile-field" key={field}>
                    <label htmlFor={id}>{copy.formLabels[field]}</label>
                    <input
                      ref={ref}
                      id={id}
                      name={field}
                      type={type}
                      value={draft[field]}
                      readOnly={field === "email"}
                      onChange={(event) => updateField(field, event.target.value)}
                      aria-invalid={Boolean(errors[field])}
                      aria-describedby={errors[field] ? `${id}-error` : undefined}
                      autoComplete="off"
                    />
                    {errors[field] && <span className="profile-field-error" id={`${id}-error`}>{errors[field]}</span>}
                  </div>
                );
              })}
            </div>
            <fieldset className="profile-custom-links">
              <legend>{copy.customLinks}</legend>
              {draft.links.map((link, index) => (
                <div className="profile-custom-link-row" key={index}>
                  <div className="profile-field">
                    <label htmlFor={`custom-link-label-${index}`}>{copy.linkLabel}</label>
                    <input id={`custom-link-label-${index}`} value={link.label} onChange={(event) => updateLink(index, "label", event.target.value)} />
                  </div>
                  <div className="profile-field">
                    <label htmlFor={`custom-link-url-${index}`}>{copy.linkUrl}</label>
                    <input id={`custom-link-url-${index}`} type="text" value={link.url} onChange={(event) => updateLink(index, "url", event.target.value)} aria-invalid={Boolean(errors[`link-${index}`])} aria-describedby={errors[`link-${index}`] ? `custom-link-error-${index}` : undefined} />
                  </div>
                  <button className="profile-remove-link" type="button" aria-label={copy.removeLink.replace("{number}", String(index + 1))} onClick={() => removeLink(index)}>
                    <ProfileIcon name="remove" />
                  </button>
                  {errors[`link-${index}`] && <span className="profile-field-error profile-link-error" id={`custom-link-error-${index}`}>{errors[`link-${index}`]}</span>}
                </div>
              ))}
              {draft.links.length === 0 && <p className="profile-empty-links">{copy.emptyLinks}</p>}
              <button className="profile-add-link" type="button" onClick={addLink}><ProfileIcon name="plus" /> {copy.addLink}</button>
            </fieldset>
            <div className="profile-form-actions">
              <button className="profile-save-button" type="submit"><ProfileIcon name="save" /> {copy.save}</button>
              <button className="profile-cancel-button" type="button" onClick={cancelEditing}>{copy.cancel}</button>
            </div>
          </form>
        )}
      </div>

      <p className="profile-status" id="profile-status" aria-live="polite">{feedback}</p>
    </section>
  );
}
