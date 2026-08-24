import { useState } from 'react';
import './App.css';

const PAGES = [
  { key: 'basic', label: 'Basic Info' },
  { key: 'background', label: 'Background' },
  { key: 'passions', label: 'Passions' },
  { key: 'arc', label: 'Character Arc' }
];

function ExpandingTextarea({ label, placeholder, value, onChange, expanded, onExpand, onDone }) {
  return (
    <div>
      {/* Normal card preview (click to expand) */}
      {!expanded && (
        <div
          className="expanding-textarea-card"
          onClick={onExpand}
          tabIndex={0}
        >
          <label>{label}</label>
          <div className="expanding-preview">{value || <span className="placeholder">{placeholder}</span>}</div>
        </div>
      )}
      {/* Modal overlay and large card (expanded) */}
      {expanded && (
        <>
          <div className="expanding-textarea-overlay-bg active" onClick={onDone}></div>
          <div className="expanding-textarea-overlay-card" onClick={e => e.stopPropagation()}>
            <label>{label}</label>
            <textarea
              autoFocus
              rows={9}
              placeholder={placeholder}
              value={value}
              style={{ width: '100%', resize: 'vertical', overflowWrap: 'break-word', wordBreak: 'break-word', boxSizing: 'border-box', maxHeight: '45vh', marginBottom: '1.2em' }}
              onChange={e => onChange(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: "-0.7em" }}>
              <button
                style={{ padding: '0.33em 1.5em', borderRadius: '7px', background: '#cab889', color: '#4c3f17', border: '1px solid #dcc477', fontWeight: 'bold', cursor: 'pointer' }}
                onClick={onDone}
              >Done</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function CharacterForm() {
  const [page, setPage] = useState(0);
  const [form, setForm] = useState({});
  const [expandedKey, setExpandedKey] = useState(null);
  function updateField(field, val) {
    setForm(f => ({ ...f, [field]: val }));
  }
  const textArea = (key, label, placeholder) => (
    <ExpandingTextarea
      key={key}
      label={label}
      placeholder={placeholder}
      value={form[key] || ''}
      onChange={v => updateField(key, v)}
      expanded={expandedKey === key}
      onExpand={() => setExpandedKey(key)}
      onDone={() => setExpandedKey(null)}
    />
  );
  return (
    <div className="character-form-container" style={{ position: 'relative', width: '100%' }}>
      <div
        className="subtab-nav subtab-vertical-tabs"
        style={{
          position: 'fixed',
          top: '50%',
          left: '10px',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          minWidth: '34px',
          zIndex: 30,
        }}
      >
        {PAGES.map((p, idx) => (
          <button
            key={p.key}
            className={`subtab-btn tab-vertical tab-${idx}${page === idx ? ' active' : ''}`}
            style={{ marginBottom: '0.41em', height: '65px', minWidth: '34px', borderRadius: '15px 0 0 15px', boxShadow: page === idx ? '2px 3px 11px #eee8, 0 1px 4px #e4dac558' : undefined, position: 'relative', zIndex: page === idx ? 2 : 1 }}
            onClick={() => setPage(idx)}
          >
            <span style={{ display: 'inline-block', transform: 'rotate(-90deg)', whiteSpace: 'nowrap', fontSize: '0.7em', letterSpacing: '0.01em', fontWeight: 500 }}>{p.label}</span>
          </button>
        ))}
      </div>
      <div className="main-fields-wrap" style={{ width: '100%', flex: 1, minWidth: 0 }}>
        {page === 0 && (
          <div>
            <input type="text" placeholder="Character Name" value={form.name || ''} onChange={e => updateField('name', e.target.value)} className="basic-input" />
            <input type="text" placeholder="Sex" value={form.sex || ''} onChange={e => updateField('sex', e.target.value)} className="basic-input" />
            <input type="text" placeholder="Race" value={form.race || ''} onChange={e => updateField('race', e.target.value)} className="basic-input" />
            {textArea('profession','Profession','What is their job?')}
            {textArea('personality','Personality','What’s your character’s personality like?')}
            {textArea('main_motivation','Main Motivation','What do they want? What drives them? Why?')}
            {textArea('inner_conflict','Inner Conflict','What is their inner conflict?')}
            {textArea('strengths','Strengths','What are they really good at?')}
            {textArea('weaknesses','Weaknesses','What are they terrible at? Where are they vulnerable?')}
          </div>
        )}
        {page === 1 && (
          <div>
            {textArea('background_hometown','Where Did They Grow Up?','What was your character’s home town like?')}
            {textArea('background_class','What Was Their Social Class Or Financial Status?','Were they rich? Poor?')}
            {textArea('background_influences','Who Were They Influenced By?','A family member? A politician? Someone famous?')}
            {textArea('background_past','How Did Their Past Affect Who They Are Now?','Past wounds? Life lessons?')}
          </div>
        )}
        {page === 2 && (
          <div>
            {textArea('passions_love','Who/What Do They Love?','')}
            {textArea('passions_hate','Who/What Do They Hate?','')}
            {textArea('passions_relationships','Relationships','Do they have a significant other? Or a life partner?')}
            {textArea('passions_loss','What Would They Do If They Lost Someone They Loved?','Cry? Avenge? Destroy the world?')}
            {textArea('passions_humor','Do They Have A Sense Of Humor?','What kind of humor do they find amusing?')}
          </div>
        )}
        {page === 3 && (
          <div>
            {textArea('char_arc_start','What Are They Like At The Start Of The Story?','')}
            {textArea('char_arc_fate_worse_than_death','Fate Worse Than Death','What Is The Worst Thing That Could Happen To This Character?')}
            {textArea('char_arc_end','At The End Of The Story How Have They Changed?','')}
          </div>
        )}
      </div>
    </div>
  );
}
