import { Routes, Route } from "react-router-dom";
import { MainPage } from "./pages/main/components/main";
import { GamePage } from "./features/game";

export function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/game" element={<GamePage />} />
        </Routes>
    );
}