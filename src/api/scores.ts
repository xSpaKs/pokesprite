import { supabase } from "../lib/supabase";

export const saveScore = async (
    username: string,
    timeMs: number,
    mode: number,
) => {
    const { error } = await supabase
        .from("pokesprite-scores")
        .insert([{ username: username, time_ms: timeMs, mode: mode }]);

    if (error) console.error("Erreur save:", error);
};

export const getTopScores = async (mode: number) => {
    const { data, error } = await supabase
        .from("pokesprite-scores")
        .select("*")
        .eq("mode", mode) // On filtre par mode
        .order("time_ms", { ascending: true }) // Le plus petit temps en premier
        .limit(10); // Top 10 seulement

    if (error) {
        console.error("Erreur fetch:", error);
        return [];
    }
    return data;
};
