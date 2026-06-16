export type UserBody = {
  login: string;
  password: string;
};

export type User = {
  id: number;
  login: string;
  password: string;
};

export type Horaire = {
  id: number;
  arrived: string;
  departure: string | null;
  user_id: number;
};
