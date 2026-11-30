import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../services/usuarios.api';
import '../features/auth/styles/authForms.css';

export function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await requestPasswordReset(email);
        } catch { /* same message anyway */ }
        setSent(true);
        setLoading(false);
    };

    return (
        <section className="auth-page">
            <h2>Recover your password</h2>

            {sent ? (
                <p>If that email is registered, we sent you a link. Check your inbox (and spam). It lasts 1 hour.</p>
            ) : (
                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="login-form__group">
                        <label>Email</label>
                        <input type="email" required placeholder="Your email" className="login-form__input"
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <button className="login-form__button" disabled={loading}>
                        {loading ? 'Sending...' : 'Send link'}
                    </button>
                </form>
            )}

            <Link to="/indexpage" className="auth-page__back">← Back</Link>
        </section>
    );
}