// Robô escolhido neste aparelho. Escolhe-se uma vez; só volta a escolher depois de sair da conta.
const KEY = "bbt-robo-escolhido";

export function getChosenRobot(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setChosenRobot(slug: string): void {
  try {
    window.localStorage.setItem(KEY, slug);
  } catch {
    // armazenamento bloqueado: a escolha vale só até recarregar
  }
}

export function clearChosenRobot(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // nada a limpar
  }
}
