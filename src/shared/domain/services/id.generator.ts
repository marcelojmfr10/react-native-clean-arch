export interface IdGenerator {
  // Devuelve un UUID nuevo.
  generate(): string;
}
