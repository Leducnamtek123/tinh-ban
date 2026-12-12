type Message = { role: "user" | "assistant"; content: string };

export const questionLimit = 1200;
const answerLimit = 2500;
const contextLimit = 4200;
const pairLimit = 4;

export function chatHistory(turns: readonly Message[]): Message[] {
  const recent = turns.slice(-(pairLimit * 2 + 1));
  const messages = recent.map(({ role, content }) => {
    const limit = role === "user" ? questionLimit : answerLimit;
    return { role, content: Array.from(content).slice(0, limit).join("") };
  });

  const lengths = messages.map(({ content }) => Array.from(content).length);
  let total = lengths.reduce((sum, length) => sum + length, 0);
  let start = 0;
  while (total > contextLimit && start + 1 < messages.length) {
    total -= lengths[start] + lengths[start + 1];
    start += 2;
  }
  return messages.slice(start);
}
