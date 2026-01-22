import { MODES_CONFIG, getSpriteUrl } from "../data/modes";

interface ModeSelectorProps {
    selectedMode: number;
    onToggleMode: (modeId: number) => void;
    onStartGame: () => void;
}

export const ModeSelector = ({
    selectedMode,
    onToggleMode,
    onStartGame,
}: ModeSelectorProps) => {
    return (
        <div className="max-w-4xl mx-auto p-6 text-center animate-in fade-in zoom-in duration-500">
            <h1 className="text-3xl font-bold text-white mb-8">
                Choisissez votre mode
            </h1>
            {/* Grille des générations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {MODES_CONFIG.map((mode) => {
                    const isSelected = selectedMode == mode.id;

                    return (
                        <button
                            key={mode.id}
                            onClick={() => onToggleMode(mode.id)}
                            className={`relative p-4 rounded-xl border-2 transition-all duration-200 group flex flex-col items-center justify-center gap-2 cursor-pointer
                ${
                    isSelected
                        ? "bg-blue-900/30 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                        : "bg-slate-900 border-slate-700 hover:border-slate-500 hover:bg-slate-800"
                }
              `}
                        >
                            <span
                                className={`font-bold ${isSelected ? "text-blue-400" : "text-slate-400"}`}
                            >
                                {mode.label}
                            </span>

                            {/* Les 3 starters */}
                            <div className="flex items-center justify-center -space-x-6 mt-2">
                                {" "}
                                {/* <-- MODIF ICI : -space-x-6 au lieu de gap */}
                                <img
                                    src={getSpriteUrl()}
                                    alt="Starter"
                                    style={
                                        Number(mode.id) === 2
                                            ? {
                                                  filter: "brightness(0)",
                                              }
                                            : {}
                                    }
                                    className={`
                w-20 h-20 object-contain relative z-10 
                transition-transform duration-300 
                ${mode.id == 2 ? "brightness-0" : ""}
                ${
                    isSelected
                        ? "scale-110 drop-shadow-md z-20" // On grossit encore plus si sélectionné
                        : "opacity-60 grayscale group-hover:grayscale-0 group-hover:opacity-100"
                }
            `}
                                />
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Boutons d'action */}
            <div className="flex gap-4 justify-center">
                <button
                    onClick={onStartGame}
                    className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xl font-bold px-12 py-3 rounded-lg shadow-lg transition-all transform hover:scale-105 cursor-pointer"
                >
                    LANCER LA PARTIE
                </button>
            </div>
        </div>
    );
};
