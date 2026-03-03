import { MainMenu } from "@/widgets/main-menu";
import { MorseToolCard } from "@/widgets/morse-tool-card";

export function MainPage() {
    return (
        <div className="page">
            <MainMenu />
            <MorseToolCard />
        </div>
    );
}