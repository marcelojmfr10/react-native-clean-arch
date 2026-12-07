export interface FilePicker {
  // Devuelve el texto del archivo elegido, o undefined si el usuario cancela.
  pickJson(): Promise<string | undefined>;
}
