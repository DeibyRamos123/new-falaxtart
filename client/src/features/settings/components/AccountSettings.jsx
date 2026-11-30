import { useState } from 'react';
import { changePassword } from '../services/account.api';
import { isPasswordValid } from '../../auth/utils/passwordRules';
import PasswordChecklist from '../../auth/components/PasswordChecklist';
import Toast from '../../../components/ui/Toast';
import useToast from '../../../hooks/useToast';
import '../../../styles/Forms.css';
import '../../auth/styles/authForms.css';
import PasswordInput from '../../auth/components/PasswordInput';

const EMPTY = { current: '', next: '', confirm: '' };

export default function AccountSettings() {
    const { toast, showToast } = useToast();
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const matches = form.next === form.confirm;
    const canSubmit = form.current && isPasswordValid(form.next) && matches && !saving;

    const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            setErrors({});
            await changePassword({ current_password: form.current, new_password: form.next });
            setForm(EMPTY);
            showToast('Password updated');
        } catch (err) {
            const data = err.response?.data || {};
            setErrors({
                current: [].concat(data.current_password || [])[0],
                next: [].concat(data.new_password || []).join(' '),
            });
            showToast('Could not update the password', 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="settings-card">
            <Toast toast={toast} />
            <h3>Change password</h3>

            <form className="login-form" onSubmit={handleSubmit}>
                <div className="login-form__group">
                    <label>Current password</label>
                    <PasswordInput type="password" name="current" className="login-form__input"
                        autoComplete="current-password" value={form.current} onChange={handleChange} />
                    {errors.current && <span className="login-form__error">{errors.current}</span>}
                </div>

                <div className="login-form__group">
                    <label>New password</label>
                    <PasswordInput type="password" name="next" className="login-form__input"
                        autoComplete="new-password" value={form.next} onChange={handleChange} />
                    <PasswordChecklist value={form.next} />
                    {errors.next && <span className="login-form__error">{errors.next}</span>}
                </div>

                <div className="login-form__group">
                    <label>Repeat new password</label>
                    <PasswordInput type="password" name="confirm" className="login-form__input"
                        autoComplete="new-password" value={form.confirm} onChange={handleChange} />
                    {form.confirm && !matches && (
                        <span className="login-form__error">Passwords do not match</span>
                    )}
                </div>

                <button className="login-form__button" disabled={!canSubmit}>
                    {saving ? 'Saving...' : 'Change password'}
                </button>
            </form>
        </section>
    );
}