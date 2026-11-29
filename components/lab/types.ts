export type LabVariant = "vulnerable" | "secure";

export type LoginResponseBody = {
  ok: boolean;
  user?: string | null;
  sql?: string;
  message?: string;
  error?: string;
};

export type LoginResult = {
  status: number;
  ms: number;
  body: LoginResponseBody;
  request: { username: string; password: string };
};

export type LabComment = { id: number; body: string };
