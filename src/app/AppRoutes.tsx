import { Routes, Route } from "react-router-dom";
import { MainPage } from "../pages/main";
import { GamePage } from "../pages/game";

export function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/game" element={<GamePage />} />
        </Routes>
    );
}