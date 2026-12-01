import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ModalForm } from '../../../components/ui/ModalForm';
import { loginUsuario } from '../../../services/usuarios.api';
import { useAuth } from '../useAuth';
import '../../../styles/Forms.css';
import PasswordInput from './PasswordInput';

export default function LoginModal({ open, onClose, redirectTo = '/home' }) {
    const navigate = useNavigate();
    const { login, loadUser } = useAuth();
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [success, setSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const onSubmit = handleSubmit(async (data) => {
        try {
            const response = await loginUsuario(data);
            const { token, user } = response.data;

            setErrorMessage('');
            setSuccess(true);
            setTimeout(async () => {
                onClose();
                setSuccess(false);
                login(user, token);
                await loadUser();
                navigate(redirectTo);
            }, 1000);
        } catch (error) {
            setErrorMessage('Invalid username or password');
            setTimeout(() => setErrorMessage(''), 2000);
        }
    });

    return (
        <ModalForm estadoModal={open} cambiarEstado={onClose} title="Log in">
            <section className="login-section">
                <span className={`login-section__message ${errorMessage ? 'login-section__message--open' : ''}`}>{errorMessage}</span>
                <span className={`login-section__message ${success ? 'login-section__message--open' : ''}`}>Logged in successfully</span>

                <form className="login-form" onSubmit={onSubmit}>
                    <div className="login-form__group">
                        <label>Username</label>
                        {errors.username && <span className="login-form__error">This field is required</span>}
                        <input type="text" placeholder="Username" className="login-form__input"
                            {...register('username', { required: true })} />
                    </div>

                    <div className="login-form__group">
                        <label>Password</label>
                        {errors.password && <span className="login-form__error">This field is required</span>}
                        <PasswordInput
                            placeholder="Password"
                            className="login-form__input"
                            autoComplete="current-password"
                            {...register('password', { required: true })}
                        />
                        <Link to="/forgot-password" className="login-form__forgot" onClick={onClose}>
                            Forgot your password?
                        </Link>
                    </div>

                    <button className="login-form__button">Login</button>
                </form>
            </section>
        </ModalForm>
    );
}