import { Horaire } from "./types";

const API = "http://localhost:8080";

// Créer un compte
export async function createUser(login: string, password: string): Promise<number> {
  const res = await fetch(`${API}/user`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password })
  });
  return res.status;
}

// Enregistrer une arrivée
export async function postArrived(login: string, password: string): Promise<number> {
  const res = await fetch(`${API}/arrived`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password })
  });
  return res.status;
}

// Enregistrer un départ
export async function putDeparture(login: string, password: string): Promise<number> {
  const res = await fetch(`${API}/departure`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password })
  });
  return res.status;
}

// Récupérer les horaires
export async function getSchedule(
  login: string,
  password: string
): Promise<{ status: number; data: Horaire[] }> {
  const res = await fetch(`${API}/schedule`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password })
  });

  if (!res.ok) return { status: res.status, data: [] };

  const data: Horaire[] = await res.json();
  return { status: res.status, data };
}
