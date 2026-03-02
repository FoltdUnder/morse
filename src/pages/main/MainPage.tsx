import { MainMenu } from "@/widgets/main-menu";
import { MorseToolCard } from "@/widgets/morse-tool-card";
import "./MainPage.less";

export function MainPage() {
    return (
        <div className="main-page">
            <MainMenu />
            <MorseToolCard />
        </div>
    );
}