import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisVertical, faBan, faFlag } from '@fortawesome/free-solid-svg-icons';
import { blockUser, unblockUser } from '../services/safety.api';
import ReportModal from './ReportModal';
import ConfirmModal from '../../../components/ui/ConfirmModal';
import Toast from '../../../components/ui/Toast';
import useToast from '../../../hooks/useToast';
import { useRequireLogin } from '../../auth/hooks/useRequireLogin';
import '../styles/safety.css';

export default function ProfileMoreMenu({ userId, username, blockedByMe, onBlockChange }) {
    const requireLogin = useRequireLogin();
    const { toast, showToast } = useToast();

    const [menu, setMenu] = useState(null);
    const [confirmBlock, setConfirmBlock] = useState(false);
    const [reportOpen, setReportOpen] = useState(false);
    const [busy, setBusy] = useState(false);

    const buttonRef = useRef(null);
    const menuRef = useRef(null);

    const toggleMenu = () => {
        if (!requireLogin()) return;               // guests go to the login
        if (menu) return setMenu(null);
        const rect = buttonRef.current.getBoundingClientRect();
        setMenu({
            bottom: window.innerHeight - rect.top + 6,
            right: window.innerWidth - rect.right,
        });
    };

    useEffect(() => {
        if (!menu) return;
        const close = () => setMenu(null);
        const handleClick = (e) => {
            if (menuRef.current?.contains(e.target) || buttonRef.current?.contains(e.target)) return;
            close();
        };
        const handleKey = (e) => e.key === 'Escape' && close();

        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [menu]);

    const confirmBlockAction = async () => {
        try {
            setBusy(true);
            if (blockedByMe) await unblockUser(userId);
            else await blockUser(userId);
            setConfirmBlock(false);
            onBlockChange?.();                     // the profile reloads and hides / shows the publications
        } catch {
            setConfirmBlock(false);
            showToast('The action failed', 'error');
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <Toast toast={toast} />

            <button
                ref={buttonRef}
                type="button"
                className="profile-more-btn"
                onClick={toggleMenu}
                aria-label="More options"
                aria-haspopup="menu"
                aria-expanded={!!menu}
            >
                <FontAwesomeIcon icon={faEllipsisVertical} />
            </button>

            {menu && createPortal(
                <div ref={menuRef} className="comment-menu" role="menu" style={{ bottom: menu.bottom, right: menu.right }}>
                    <button type="button" className="comment-menu__item"
                        onClick={() => { setMenu(null); setConfirmBlock(true); }}>
                        <FontAwesomeIcon icon={faBan} /> {blockedByMe ? 'Unblock' : 'Block'}
                    </button>
                    <button type="button" className="comment-menu__item comment-menu__item--danger"
                        onClick={() => { setMenu(null); setReportOpen(true); }}>
                        <FontAwesomeIcon icon={faFlag} /> Report
                    </button>
                </div>,
                document.body
            )}

            <ConfirmModal
                open={confirmBlock}
                message={blockedByMe
                    ? `Unblock @${username}?`
                    : `Block @${username}? You won't see their publications and they won't see your profile.`}
                confirmText={blockedByMe ? 'Unblock' : 'Block'}
                cancelText="Cancel"
                loading={busy}
                onConfirm={confirmBlockAction}
                onCancel={() => setConfirmBlock(false)}
            />

            {reportOpen && (
                <ReportModal
                    userId={userId}
                    username={username}
                    onClose={() => setReportOpen(false)}
                    onDone={(message, type) => { setReportOpen(false); showToast(message, type); }}
                />
            )}
        </>
    );
}