import { forwardRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import '../styles/passwordInput.css';

const PasswordInput = forwardRef(function PasswordInput({ className = '', ...props }, ref) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="password-input">
            <input
                ref={ref}
                type={visible ? 'text' : 'password'}
                className={`${className} password-input__field`}
                {...props}
            />
            <button
                type="button"
                className="password-input__toggle"
                onClick={() => setVisible((prev) => !prev)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                tabIndex={-1}
            >
                <FontAwesomeIcon icon={visible ? faEyeSlash : faEye} />
            </button>
        </div>
    );
});

export default PasswordInput;