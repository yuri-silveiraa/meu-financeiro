export interface AuthUserDTO {
  id: number;
  email: string;
  name: string | null;
  avatar_url: string | null;
  saldo_atual: number;
}

export interface AuthResponseDTO {
  token: string;
  user: AuthUserDTO;
}

export interface GoogleLoginDTO {
  credential: string;
  consentAccepted?: boolean;
}
