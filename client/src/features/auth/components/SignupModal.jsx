import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ModalForm } from '../../../components/ui/ModalForm';
import { createUsuario } from '../../../services/usuarios.api';
import { useUsernameAvailability } from '../hooks/useUsernameAvailability';
import { isPasswordValid } from '../utils/passwordRules';
import PasswordChecklist from './PasswordChecklist';
import UsernameStatus from './UsernameStatus';
import '../../../styles/Forms.css';
import '../styles/authForms.css';
import PasswordInput from './PasswordInput';

const REQUIRED = 'This field is required';

export default function SignupModal({ open, onClose }) {
    const navigate = useNavigate();
    const { register, handleSubmit, watch, setError, reset, formState: { errors } } = useForm();
    const [success, setSuccess] = useState(false);

    const username = watch('username');
    const password = watch('password', '');
    const usernameStatus = useUsernameAvailability(username);

    const canSubmit = usernameStatus === 'available' && isPasswordValid(password);

    const onSubmit = handleSubmit(async (data) => {
        try {
            await createUsuario(data);
            setSuccess(true);
            setTimeout(() => {
                onClose();
                setSuccess(false);
                reset();
                navigate('/');
            }, 3000);
        } catch (error) {
            // show the backend errors under each field
            const serverErrors = error.response?.data;
            if (serverErrors && typeof serverErrors === 'object') {
                Object.entries(serverErrors).forEach(([field, messages]) =>
                    setError(field, { type: 'server', message: [].concat(messages)[0] })
                );
            }
        }
    });

    const fieldError = (name) =>
        errors[name] && <span className="login-form__error">{errors[name].message}</span>;

    return (
        <ModalForm estadoModal={open} cambiarEstado={onClose} title="Sign up">
            <section className="login-section">
                {success && <span className="login-section__message login-section__message--open">User created successfully!</span>}

                <form className="login-form" onSubmit={onSubmit}>
                    <div className="login-form__group">
                        <label>Username</label>
                        <input type="text" placeholder="Username" className="login-form__input" autoComplete="off"
                            {...register('username', { required: REQUIRED })} />
                        <UsernameStatus status={usernameStatus} />
                        {fieldError('username')}
                    </div>

                    <div className="login-form__group">
                        <label>Email</label>
                        <input type="email" placeholder="Email" className="login-form__input"
                            {...register('email', { required: REQUIRED })} />
                        {fieldError('email')}
                    </div>

                    <div className="login-form__group">
                        <label>Password</label>
                        <PasswordInput
                            placeholder="Password"
                            className="login-form__input"
                            autoComplete="new-password"
                            {...register('password', { required: REQUIRED })}
                        />
                        <PasswordChecklist value={password} />
                        {fieldError('password')}
                    </div>

                    <div className="login-form__group">
                        <label>First name</label>
                        <input type="text" placeholder="First name" className="login-form__input"
                            {...register('first_name', { required: REQUIRED })} />
                        {fieldError('first_name')}
                    </div>

                    <div className="login-form__group">
                        <label>Last name</label>
                        <input type="text" placeholder="Last name" className="login-form__input"
                            {...register('last_name', { required: REQUIRED })} />
                        {fieldError('last_name')}
                    </div>

                    <div className="login-form__group">
                        <label>Date of birth</label>
                        <input type="date" className="login-form__input"
                            {...register('date_birth', { required: REQUIRED })} />
                        {fieldError('date_birth')}
                    </div>

                    <button className="login-form__button" disabled={!canSubmit}>Sign up</button>
                </form>
            </section>
        </ModalForm>
    );
}