const CLASSES: Record<string, string> = {
  Concluída: 'chip chip-sucesso',
  Regular: 'chip chip-sucesso',
  Realizado: 'chip chip-info',
  Realizada: 'chip chip-neutro',
  'Em curso': 'chip chip-info',
  'Em acompanhamento': 'chip chip-info',
  Advertência: 'chip chip-aviso',
  'Medida em atraso': 'chip chip-erro',
  Registada: 'chip chip-erro',
  'Por cumprir': 'chip chip-aviso',
  Cumprida: 'chip chip-sucesso',
  'Não cumprida': 'chip chip-erro',
};

export function classeChip(estado: string): string {
  return CLASSES[estado] ?? 'chip chip-neutro';
}
