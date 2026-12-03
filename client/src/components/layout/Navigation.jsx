import { Link } from 'react-router-dom';
import logo from '../../assets/images/logoFalax.png';
import '../../styles/header.css';
import { useAuth } from '../../features/auth/useAuth';
import GuestActions from '../../features/auth/components/GuestActions';
import UserActions from '../../features/auth/components/UserActions';
import SearchBar from '../../features/search/components/SearchBar';

export function Navigation() {
    const { isAuthenticated } = useAuth();

    return (
        <header className="header">
            <Link to={isAuthenticated ? '/home' : '/indexpage'} className="header__link">
                <div className="header__logo">
                    <img className="logo" src={logo} alt="logo" />
                    <h1 className="header__title">FALAXGUILD</h1>
                </div>
            </Link>

            <SearchBar />

            {isAuthenticated ? <UserActions /> : <GuestActions />}
        </header>
    );
}