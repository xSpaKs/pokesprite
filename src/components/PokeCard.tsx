import type { Pokemon } from "../data/pokemon";
import { memo } from "react";

interface PokeCardProps {
    pokemon: Pokemon;
}

export const PokeCard = memo(({ pokemon }: PokeCardProps) => {
    const containerStyle =
        "bg-slate-800 border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.1)]"; // Trouvé (Vert)

    return (
        <div
            className={`
        relative flex items-center justify-between 
        h-14 px-3 rounded-md border 
        transition-all duration-200
        ${containerStyle}
      `}
        >
            {/* 3. DROITE : Sprite du Pokémon ou Pokéball */}
            <div className="w-10 h-10 flex items-center justify-center p-0.5 ml-1 relative">
                <img
                    src={pokemon.sprites.regular}
                    alt={pokemon.name.fr}
                    className="w-full h-full object-contain drop-shadow-lg scale-150 animate-in zoom-in duration-300"
                />
            </div>
        </div>
    );
});
