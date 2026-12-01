export class ValidationError extends Error {
  readonly statusCode = 400;
  readonly details: string[];

  constructor(message: string, details: string[] = [message]) {
    super(message);
    this.name = "ValidationError";
    this.details = details;
  }
}

export interface CreateUserInput {
  naam: string;
}

/**
 * Valideert de request body voor het aanmaken van een gebruiker (volgens UserInput in docs/api.md).
 */
export function validateCreateUser(body: unknown): CreateUserInput {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ValidationError("Request body moet een JSON-object zijn.");
  }

  const rawNaam = (body as Record<string, unknown>).naam;

  if (typeof rawNaam !== "string") {
    throw new ValidationError("Ongeldige invoer: 'naam' is verplicht.", [
      "naam moet een tekst zijn",
    ]);
  }

  const naam = rawNaam.trim();

  if (naam.length === 0) {
    throw new ValidationError("Ongeldige invoer: 'naam' mag niet leeg zijn.", [
      "naam mag niet leeg zijn",
    ]);
  }

  if (naam.length > 100) {
    throw new ValidationError("Ongeldige invoer: 'naam' is te lang.", [
      "naam mag maximaal 100 tekens zijn",
    ]);
  }

  return { naam };
}


export function parsePagination(searchParams: URLSearchParams): {
  limit: number;
  offset: number;
} {
  const rawLimit = searchParams.get("limit");
  const rawOffset = searchParams.get("offset");

  let limit = 50;
  if (rawLimit !== null) {
    const parsed = Number(rawLimit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      throw new ValidationError("Ongeldige paginatieparameter 'limit'.", [
        "limit moet een geheel getal tussen 1 en 100 zijn",
      ]);
    }
    limit = parsed;
  }

  let offset = 0;
  if (rawOffset !== null) {
    const parsed = Number(rawOffset);
    if (!Number.isInteger(parsed) || parsed < 0) {
      throw new ValidationError("Ongeldige paginatieparameter 'offset'.", [
        "offset moet een geheel getal >= 0 zijn",
      ]);
    }
    offset = parsed;
  }

  return { limit, offset };
}

