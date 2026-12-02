import { useNavigate } from "react-router";
import { clearAuthToken } from "../utils/authToken";
import "./SlackNavbar.css";

/* Isotipo oficial de Slack (cuatro colores) */
function SlackLogoMark() {
    return (
        <svg width="26" height="26" viewBox="0 0 122.8 122.8" aria-hidden="true">
            <path
                d="M25.8 77.6c0 7.1-5.8 12.9-12.9 12.9S0 84.7 0 77.6s5.8-12.9 12.9-12.9h12.9v12.9zm6.5 0c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9v32.3c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9V77.6z"
                fill="#e01e5a"
            />
            <path
                d="M45.2 25.8c-7.1 0-12.9-5.8-12.9-12.9S38.1 0 45.2 0s12.9 5.8 12.9 12.9v12.9H45.2zm0 6.5c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H12.9C5.8 58.1 0 52.3 0 45.2s5.8-12.9 12.9-12.9h32.3z"
                fill="#36c5f0"
            />
            <path
                d="M97 45.2c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9-5.8 12.9-12.9 12.9H97V45.2zm-6.5 0c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9V12.9C64.7 5.8 70.5 0 77.6 0s12.9 5.8 12.9 12.9v32.3z"
                fill="#2eb67d"
            />
            <path
                d="M77.6 97c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9-12.9-5.8-12.9-12.9V97h12.9zm0-6.5c-7.1 0-12.9-5.8-12.9-12.9s5.8-12.9 12.9-12.9h32.3c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H77.6z"
                fill="#ecb22e"
            />
        </svg>
    );
}

/* Icono de cerrar sesión */
function LogoutIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
    );
}

export default function SlackNavbar() {
    const navigate = useNavigate();

    function handleLogout() {
        clearAuthToken();
        navigate("/login", { replace: true });
    }

    return (
        <header className="slack-navbar">
            <div className="slack-navbar-inner">
                <a href="#" className="slack-navbar-logo" aria-label="Slack, inicio">
                    <SlackLogoMark />
                    <span className="slack-navbar-wordmark">slack</span>
                    <span className="slack-navbar-from">
                        from <strong>salesforce</strong>
                    </span>
                </a>

                <div className="slack-navbar-actions">
                    <button
                        type="button"
                        className="slack-navbar-btn-outline"
                        onClick={handleLogout}
                    >
                        <LogoutIcon />
                        <span>CERRAR SESIÓN</span>
                    </button>
                </div>
            </div>
        </header>
    );
}
