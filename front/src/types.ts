export type Horaire = {
  id: number;
  arrived: string;
  departure: string | null;
};

export type ApiResponse = {
  error?: string;
  id?: number;
};
