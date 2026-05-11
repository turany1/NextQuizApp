export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getScoreLabel(score: number): "Excellent!" | "Good effort!" | "Keep practicing!" {
  if (score >= 80) return "Excellent!";
  if (score >= 50) return "Good effort!";
  return "Keep practicing!";
}
