import { useEffect, useState } from "react";
import type { Pokemon } from "../data/pokemon"; // Assure-toi que le chemin est bon
import { normalizeInput } from "../utils/text";
import { Loader2, Clock, Target } from "lucide-react";
import { getPixelSprite } from "../utils/sprites";
import { GameWon } from "./GameWon";
import { MODES_CONFIG } from "../data/modes";
// import { MODES_CONFIG } from "../data/modes"; // Décommente si tu as ce fichier

interface GameBoardProps {
    selectedMode: number; // 1 = Normal, 2 = Shadow
    onBack: () => void;
}

export const GameBoard = ({ selectedMode, onBack }: GameBoardProps) => {
    const [gameQueue, setGameQueue] = useState<Pokemon[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [input, setInput] = useState("");
    const [startTime, setStartTime] = useState<number>(0);
    const [endTime, setEndTime] = useState<number>(0);
    const [isWon, setIsWon] = useState(false);
    const [currentDuration, setCurrentDuration] = useState(0);

    // 1. CHARGEMENT DES 100 POKÉMONS ALÉATOIRES
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // A. On génère 100 IDs aléatoires uniques entre 1 et 1025
                const randomIds = new Set<number>();
                while (randomIds.size < 100) {
                    const randomId = Math.floor(Math.random() * 1025) + 1;
                    randomIds.add(randomId);
                }
                const idsArray = Array.from(randomIds);

                // B. On fetch uniquement ces 100 Pokémon
                const query = `
                query getRandomPokemon($ids: [Int!]) {
                    pokemon_v2_pokemonspecies(where: {id: {_in: $ids}}) {
                        id
                        pokemon_v2_pokemonspeciesnames(where: {language_id: {_eq: 5}}) {
                            name
                        }
                    }
                }
                `;

                const response = await fetch(
                    "https://beta.pokeapi.co/graphql/v1beta",
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            query: query,
                            variables: { ids: idsArray },
                        }),
                    },
                );

                const json = await response.json();
                const rawData = json.data.pokemon_v2_pokemonspecies;

                // C. Formatage des données
                const formattedData: Pokemon[] = rawData.map((p: any) => {
                    const frName =
                        p.pokemon_v2_pokemonspeciesnames[0]?.name || "Unknown";

                    return {
                        pokedexId: p.id,
                        generation: 0, // Pas important ici
                        category: "Pokemon",
                        name: { fr: frName, en: "Unknown" },
                        normalizedName: normalizeInput(frName), // Pré-calcul pour la perf
                        sprites: { regular: getPixelSprite(p.id) },
                        types: [], // Pas besoin des types pour ce mode
                        found: false,
                    };
                });

                // D. On mélange le tableau pour que l'ordre ne soit pas croissant (ID)
                const shuffled = formattedData.sort(() => Math.random() - 0.5);

                setGameQueue(shuffled);
            } catch (error) {
                console.error("Erreur API:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // 2. CHRONO (Identique à PokeQuiz)
    useEffect(() => {
        if (!loading && gameQueue.length > 0) {
            setStartTime(Date.now());
            setIsWon(false);
        }
    }, [loading]);

    useEffect(() => {
        if (loading || isWon) return;
        const interval = setInterval(() => {
            setCurrentDuration(Date.now() - startTime);
        }, 1000);
        return () => clearInterval(interval);
    }, [loading, startTime, isWon]);

    // 3. LOGIQUE DE JEU (C'est ici que ça change)
    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setInput(val);

        const cleanGuess = normalizeInput(val);

        // On regarde seulement le Pokémon ACTUEL
        const currentPokemon = gameQueue[currentIndex];

        if (cleanGuess === currentPokemon.normalizedName) {
            // --- BONNE RÉPONSE ---

            // 1. On valide ce pokemon (utile pour le récap de fin)
            const newQueue = [...gameQueue];
            newQueue[currentIndex].found = true;
            setGameQueue(newQueue);

            // 2. On passe au suivant ou on gagne
            if (currentIndex + 1 >= gameQueue.length) {
                setEndTime(Date.now());
                setIsWon(true);
            } else {
                setCurrentIndex((prev) => prev + 1);
                setInput(""); // On vide le champ pour le suivant
            }
        }
    };

    const formatTimer = (ms: number) => {
        const seconds = Math.floor((ms / 1000) % 60);
        const minutes = Math.floor(ms / 1000 / 60);
        return `${minutes}:${seconds.toString().padStart(2, "0")}`;
    };

    if (isWon) {
        return (
            <GameWon
                duration={endTime - startTime}
                selectedMode={selectedMode}
                onRestart={onBack}
                onBackToMenu={onBack}
            />
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-white">
                <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
                <p>Invocation des esprits...</p>
            </div>
        );
    }

    // Le Pokémon qu'on doit trouver maintenant
    const currentPokemon = gameQueue[currentIndex];

    // Est-ce qu'on est en mode Shadow ?
    const isShadowMode = selectedMode === 2;

    return (
        <div className="max-w-7xl mx-auto pb-20 min-h-screen flex flex-col">
            {/* --- HEADER STICKY --- */}
            <div className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 p-4 shadow-2xl">
                <div className="max-w-3xl mx-auto flex flex-col gap-4">
                    <div className="flex justify-between items-center text-white relative">
                        {/* GAUCHE */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onBack}
                                className="text-sm text-slate-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-800"
                            >
                                <span>←</span>{" "}
                                <span className="hidden sm:inline">Menu</span>
                            </button>
                        </div>

                        {/* CENTRE : TIMER */}
                        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 font-mono text-xl font-bold text-blue-400 bg-slate-900/50 px-3 py-1 rounded-lg border border-slate-800">
                            <Clock className="w-5 h-5" />
                            <span>{formatTimer(currentDuration)}</span>
                        </div>

                        {/* DROITE : COMPTEUR 1/100 */}
                        <div className="flex items-center gap-2 font-bold text-xl">
                            <Target className="text-purple-500 w-5 h-5" />
                            <span>
                                {currentIndex}{" "}
                                <span className="text-slate-500 text-sm">
                                    / {gameQueue.length}
                                </span>
                            </span>
                        </div>
                    </div>

                    {/* BARRE DE PROGRESSION */}
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-linear-to-r from-purple-600 to-pink-500 transition-all duration-300 ease-out"
                            style={{
                                width: `${(currentIndex / gameQueue.length) * 100}%`,
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* --- ZONE DE JEU CENTRALE --- */}
            <div className="flex-1 flex flex-col items-center justify-center p-4 gap-8">
                {/* LA CARTE DU POKEMON */}
                <div className="relative group">
                    {/* Effet de brillance derrière */}
                    <div className="absolute -inset-4 bg-linear-to-r from-blue-600 to-purple-600 rounded-full blur-xl opacity-20 animate-pulse"></div>

                    <div className="relative w-64 h-64 sm:w-80 sm:h-80 bg-slate-900/80 border-2 border-slate-700 rounded-2xl flex items-center justify-center shadow-2xl p-8">
                        {currentPokemon && (
                            <img
                                key={currentPokemon.pokedexId} // Important pour reset l'animation à chaque changement
                                src={currentPokemon.sprites.regular}
                                alt="Who is that pokemon?"
                                style={
                                    Number(selectedMode) === 2
                                        ? {
                                              filter: "brightness(0)",
                                          }
                                        : {}
                                }
                                className={`
                                    w-full h-full object-contain drop-shadow-2xl animate-in zoom-in duration-300
                                `}
                                draggable={false}
                            />
                        )}
                    </div>
                </div>

                {/* ZONE DE SAISIE */}
                <div className="w-full max-w-md relative">
                    <input
                        type="text"
                        value={input}
                        onChange={handleInput}
                        autoFocus
                        placeholder="Quel est ce Pokémon ?"
                        className="w-full bg-slate-900/90 border-2 border-slate-600 text-center text-white text-2xl rounded-2xl py-4 px-6 focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all placeholder:text-slate-600 shadow-xl"
                    />

                    {/* Indicateur de mode */}
                    <div className="mt-4 text-center">
                        <span
                            className={`text-xs uppercase tracking-widest font-bold py-1 px-3 rounded-full border 
                            ${
                                isShadowMode
                                    ? "bg-slate-950 text-slate-400 border-slate-800"
                                    : "bg-blue-950/30 text-blue-400 border-blue-900/30"
                            }`}
                        >
                            Mode{" "}
                            {
                                MODES_CONFIG.find((m) => m.id == selectedMode)
                                    ?.label
                            }
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};
