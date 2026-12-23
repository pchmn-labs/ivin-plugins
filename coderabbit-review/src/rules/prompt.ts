export const fillPrompt = (setting: unknown, fallback: string, values: Readonly<Record<string, string>>): string => {
  const template = typeof setting === "string" && setting.trim() !== "" ? setting : fallback
  return Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, value), template)
}
