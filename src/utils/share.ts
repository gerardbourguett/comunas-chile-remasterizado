import type { Guess } from "../types";

export const generateShareText = (
  won: boolean,
  guessCount: number,
  maxAttempts: number,
  guesses: Guess[]
): string => {
  const today = new Date();
  const dateStr = `${today.getDate().toString().padStart(2, "0")}/${(today.getMonth() + 1).toString().padStart(2, "0")}/${today.getFullYear().toString().slice(2)}`;

  const statusEmoji = won ? "✅" : "❌";
  const attempts = won ? `${guessCount}/${maxAttempts}` : `X/${maxAttempts}`;

  // Generate visual representation of attempts
  const visual = guesses.reverse().map((guess) => {
    const { checks, temperature } = guess;

    // Temperature emoji
    let tempEmoji = "";
    switch (temperature) {
      case "burning":
        tempEmoji = "🔥";
        break;
      case "hot":
        tempEmoji = "🟠";
        break;
      case "warm":
        tempEmoji = "🟡";
        break;
      case "cold":
        tempEmoji = "🔵";
        break;
      case "frozen":
        tempEmoji = "❄️";
        break;
    }

    // Build check pattern
    const regionIcon = checks.region ? "🟩" : "⬛";
    const provinceIcon = checks.province ? "🟩" : "⬛";
    const gpsIcon = guess.showDirection ? "🧭" : "🔒";

    const penaltyIcon = guess.cost > 1 ? "⚠️" : "";
    return `${regionIcon}${provinceIcon}${gpsIcon}${tempEmoji}${penaltyIcon}`;
  }).join("\n");

  return `CHILELE ${dateStr} ${statusEmoji} ${attempts}\n\n${visual}\n\nhttps://chilele.cl`;
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error("Failed to copy:", err);
    return false;
  }
};
