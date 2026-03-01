import { Routes, Route } from "react-router-dom";
import { MainPage } from "./pages/main/components/main";
import { GameScreen } from "./game/GameScreen";

export function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/game" element={<GameScreen />} />
        </Routes>
    );
}