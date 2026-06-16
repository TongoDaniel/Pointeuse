import { postArrived, putDeparture } from "./api";

const loginInput = document.querySelector<HTMLInputElement>("#login")!;
const passwordInput = document.querySelector<HTMLInputElement>("#password")!;
const btnArrived = document.querySelector<HTMLButtonElement>("#btn-arrived")!;
const btnDeparture = document.querySelector<HTMLButtonElement>("#btn-departure")!;
const message = document.querySelector<HTMLParagraphElement>("#message")!;

function showMessage(text: string, isError: boolean): void {
  message.textContent = text;
  message.className = "message " + (isError ? "error" : "success");
}

function getCredentials(): { login: string; password: string } | null {
  const login = loginInput.value.trim();
  const password = passwordInput.value.trim();
  if (!login || !password) {
    showMessage("Veuillez remplir le login et le mot de passe.", true);
    return null;
  }
  return { login, password };
}

async function handleArrived(): Promise<void> {
  const credentials = getCredentials();
  if (!credentials) return;

  const status = await postArrived(credentials.login, credentials.password);

  if (status === 201) {
    showMessage("Arrivée enregistrée !", false);
  } else if (status === 401) {
    showMessage("Identifiants incorrects.", true);
  } else if (status === 409) {
    showMessage("Vous avez déjà pointé votre arrivée.", true);
  } else {
    showMessage("Une erreur est survenue.", true);
  }
}

async function handleDeparture(): Promise<void> {
  const credentials = getCredentials();
  if (!credentials) return;

  const status = await putDeparture(credentials.login, credentials.password);

  if (status === 200) {
    showMessage("Départ enregistré !", false);
  } else if (status === 401) {
    showMessage("Identifiants incorrects.", true);
  } else if (status === 404) {
    showMessage("Aucune arrivée enregistrée.", true);
  } else {
    showMessage("Une erreur est survenue.", true);
  }
}

btnArrived.addEventListener("click", handleArrived);
btnDeparture.addEventListener("click", handleDeparture);
