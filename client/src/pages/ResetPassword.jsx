import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { confirmPasswordReset } from '../services/usuarios.api';
import { isPasswordValid } from '../features/auth/utils/passwordRules';
import PasswordChecklist from '../features/auth/components/PasswordChecklist';
import '../features/auth/styles/authForms.css';
import PasswordInput from '../features/auth/components/PasswordInput';

export function ResetPassword() {
    const { uid, token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);
    const [loading, setLoading] = useState(false);

    const matches = password === confirm;
    const canSubmit = isPasswordValid(password) && matches && !loading;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            setError('');
            await confirmPasswordReset({ uid, token, password });
            setDone(true);
            setTimeout(() => navigate('/indexpage'), 3000);
        } catch (err) {
            const msg = err.response?.data?.error;
            setError([].concat(msg || 'This link is invalid or has expired.').join(' '));
        } finally {
            setLoading(false);
        }
    };

    if (done) {
        return <section className="auth-page"><p>Password updated! Now you can log in.</p></section>;
    }

    return (
        <section className="auth-page">
            <h2>Choose a new password</h2>

            <form className="login-form" onSubmit={handleSubmit}>
                <div className="login-form__group">
                    <label>New password</label>
                    <PasswordInput type="password" className="login-form__input" autoComplete="new-password"
                        value={password} onChange={(e) => setPassword(e.target.value)} />
                    <PasswordChecklist value={password} />
                </div>

                <div className="login-form__group">
                    <label>Repeat password</label>
                    <PasswordInput type="password" className="login-form__input" autoComplete="new-password"
                        value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                    {confirm && !matches && <span className="login-form__error">Passwords do not match</span>}
                </div>

                {error && <span className="login-form__error">{error}</span>}
                <button className="login-form__button" disabled={!canSubmit}>
                    {loading ? 'Saving...' : 'Change password'}
                </button>
            </form>

            <Link to="/forgot-password" className="auth-page__back">Request a new link</Link>
        </section>
    );
}