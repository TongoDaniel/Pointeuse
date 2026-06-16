import { getSchedule } from "./api";
import { Horaire } from "./types";

const loginInput = document.querySelector<HTMLInputElement>("#login")!;
const passwordInput = document.querySelector<HTMLInputElement>("#password")!;
const btnSchedule = document.querySelector<HTMLButtonElement>("#btn-schedule")!;
const message = document.querySelector<HTMLParagraphElement>("#message")!;
const results = document.querySelector<HTMLDivElement>("#results")!;
const listeHoraires = document.querySelector<HTMLUListElement>("#liste-horaires")!;

function showMessage(text: string, isError: boolean): void {
  message.textContent = text;
  message.className = "message " + (isError ? "error" : "success");
}

async function handleSchedule(): Promise<void> {
  const login = loginInput.value.trim();
  const password = passwordInput.value.trim();

  if (!login || !password) {
    showMessage("Veuillez remplir le login et le mot de passe.", true);
    return;
  }

  const { status, data } = await getSchedule(login, password);

  if (status === 401) {
    showMessage("Identifiants incorrects.", true);
    results.classList.add("hidden");
    return;
  }

  if (status !== 200) {
    showMessage("Une erreur est survenue.", true);
    return;
  }

  listeHoraires.innerHTML = "";

  if (data.length === 0) {
    showMessage("Aucun horaire enregistré.", false);
    results.classList.add("hidden");
    return;
  }

  showMessage("", false);
  results.classList.remove("hidden");

  data.forEach((h: Horaire) => {
    const li = document.createElement("li");
    const departureText = h.departure
      ? `Départ : ${h.departure}`
      : `<span class="departure-missing">Départ non enregistré</span>`;
    li.innerHTML = `Arrivée : ${h.arrived} — ${departureText}`;
    listeHoraires.appendChild(li);
  });
}

btnSchedule.addEventListener("click", handleSchedule);
