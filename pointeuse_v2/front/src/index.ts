import { createUser } from "./api";

const loginInput = document.querySelector<HTMLInputElement>("#login")!;
const passwordInput = document.querySelector<HTMLInputElement>("#password")!;
const btnCreate = document.querySelector<HTMLButtonElement>("#btn-create")!;
const message = document.querySelector<HTMLParagraphElement>("#message")!;

function showMessage(text: string, isError: boolean): void {
  message.textContent = text;
  message.className = "message " + (isError ? "error" : "success");
}

async function handleCreate(): Promise<void> {
  const login = loginInput.value.trim();
  const password = passwordInput.value.trim();

  if (!login || !password) {
    showMessage("Veuillez remplir tous les champs.", true);
    return;
  }

  const status = await createUser(login, password);

  if (status === 201) {
    showMessage("Compte créé avec succès !", false);
    loginInput.value = "";
    passwordInput.value = "";
  } else if (status === 409) {
    showMessage("Ce login est déjà utilisé.", true);
  } else {
    showMessage("Une erreur est survenue.", true);
  }
}

btnCreate.addEventListener("click", handleCreate);
