import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import LoginModal from './LoginModal';
import SignupModal from './SignupModal';

export default function GuestActions() {
    const [loginOpen, setLoginOpen] = useState(false);
    const [signupOpen, setSignupOpen] = useState(false);
    const [redirectTo, setRedirectTo] = useState('/home');

    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if (location.state?.openLogin) {
            setRedirectTo(location.state.from || '/home');
            setLoginOpen(true);
            // clear the state so a page reload doesn't open the modal again
            navigate(location.pathname, { replace: true, state: null });
        }
    }, [location.state]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div>
            <div className="buttons-auth">
                <button className="buttons-auth__login" onClick={() => { setRedirectTo('/home'); setLoginOpen(true); }}>Log in</button>
                <button className="buttons-auth__sign-up" onClick={() => setSignupOpen(true)}>Sign up</button>
            </div>

            <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} redirectTo={redirectTo} />
            <SignupModal open={signupOpen} onClose={() => setSignupOpen(false)} />
        </div>
    );
}