import { useState } from 'react';
import LoginModal from './LoginModal';
import SignupModal from './SignupModal';

export default function GuestActions() {
    const [loginOpen, setLoginOpen] = useState(false);
    const [signupOpen, setSignupOpen] = useState(false);

    return (
        <div>
            <div className="buttons-auth">
                <button className="buttons-auth__login" onClick={() => setLoginOpen(true)}>Log in</button>
                <button className="buttons-auth__sign-up" onClick={() => setSignupOpen(true)}>Sign up</button>
            </div>

            <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
            <SignupModal open={signupOpen} onClose={() => setSignupOpen(false)} />
        </div>
    );
}