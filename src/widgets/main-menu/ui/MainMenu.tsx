import { useNavigate } from "react-router-dom";
import "./MainMenu.less";

export function MainMenu() {
    const navigate = useNavigate();

    return (
        <header className="main-header">
            <div className="title-block">
                <h1>Morse Radar</h1>
                <p className="subtitle">Train with the game or use Morse translation tool.</p>
            </div>

            <div className="primary-actions">
                <button className="primary" onClick={() => navigate("/game")}>
                    Play game
                </button>
            </div>
        </header>
    );
}