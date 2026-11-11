import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import { LAB_TITLE } from '../contact';

const BLANK = { name: '', university_uid: '', course: '', department: '', class_section: '', mobile: '', email: '', consent: false, website: '' };

/** Public page opened from the QR code. No login. Works on a phone. */
export default function Register() {
  const { code } = useParams();
  const [lab, setLab] = useState(null);
  const [bad, setBad] = useState('');
  const [f, setF] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [slow, setSlow] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    api.get('/public/labs/' + encodeURIComponent(code)).then(setLab).catch((e) => setBad(e.message));
  }, [code]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    // tidy the details and say clearly what is wrong before sending
    const clean = {
      ...f,
      name: f.name.trim().replace(/\s+/g, ' '),
      university_uid: f.university_uid.trim(),
      course: f.course.trim(), department: f.department.trim(), class_section: f.class_section.trim(),
      mobile: f.mobile.replace(/[\s\-().]/g, ''),
      email: f.email.trim(),
    };
    if (clean.name.length < 2) return setError('Please enter your full name.');
    if (clean.university_uid.length < 3) return setError('Please enter your university ID (UID).');
    if (!/^\+?\d{10,13}$/.test(clean.mobile)) return setError('Please enter a valid mobile number (10 digits, numbers only).');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean.email)) return setError('Please enter a valid e-mail address.');
    setBusy(true);
    const timer = setTimeout(() => setSlow(true), 6000);       // a sleeping free server needs up to a minute
    try {
      const r = await api.post('/public/register', { ...clean, lab_code: code });
      setDone(r.message);
    } catch (err) { setError(err.message); }
    clearTimeout(timer);
    setSlow(false);
    setBusy(false);
  };

  return (
    <div className="page">
    <div className="reg-wrap">
      <div className="reg-card">
        <div className="reg-head">
          <Logo size={56} />
          <div>
            <h1>Student registration</h1>
            <p>{lab ? lab.name : LAB_TITLE}<br /><small>University Institute of Computing, Chandigarh University</small></p>
          </div>
        </div>

        {bad && <p className="error">{bad}</p>}
        {done ? (
          <div className="reg-done">
            <h2>Thank you</h2>
            <p>{done}</p>
            <p className="muted">A lab staff member will check your details and link your ID card. You will receive an e-mail when it is approved. Keep your registration number in case you need to ask the staff.</p>
          </div>
        ) : (
          lab && (
            <form className="form" onSubmit={submit}>
              <p className="muted">Fill this form once. Use your own details, exactly as on your ID card.</p>
              <label className="field"><span>Full name</span><input value={f.name} onChange={set('name')} required minLength={2} autoComplete="name" /></label>
              <label className="field"><span>University ID (UID)</span><input value={f.university_uid} onChange={set('university_uid')} required minLength={3} autoCapitalize="characters" /></label>
              <div className="grid2">
                <label className="field"><span>Course</span><input value={f.course} onChange={set('course')} required placeholder="e.g. MCA" /></label>
                <label className="field"><span>Department</span><input value={f.department} onChange={set('department')} required placeholder="e.g. UIC" /></label>
              </div>
              <label className="field"><span>Class / section</span><input value={f.class_section} onChange={set('class_section')} required /></label>
              <label className="field"><span>Mobile number</span><input type="tel" inputMode="numeric" value={f.mobile} onChange={set('mobile')} required placeholder="10 digits" autoComplete="tel" /></label>
              <label className="field"><span>E-mail address</span><input type="email" value={f.email} onChange={set('email')} required autoComplete="email" />
                <small>Codes and receipts for the equipment you borrow are sent here.</small></label>
              <input className="hp" name="hp_check" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} />
              <label className="check"><input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />
                <span>I agree that these details are stored by the laboratory to record the equipment I borrow.</span></label>
              {error && <p className="error" role="alert">{error}</p>}
              {slow && <p className="notice">The server is waking up. Please wait, this can take up to a minute. Do not close this page.</p>}
              <button className="btn wide" disabled={busy || !f.consent}>{busy ? 'Sending…' : 'Submit registration'}</button>
            </form>
          )
        )}
      </div>
    </div>
    <Footer />
    </div>
  );
}
